"""Local tests for the Braket verify handler.

By default the handler runs in-process. With BRAKET_VERIFY_URL set to the Lambda runtime
interface emulator of the container (see README "How to run"), the same tests call the container.
"""

import base64
import json
import os
import urllib.request
from importlib.metadata import version
from pathlib import Path

import numpy as np
import pytest

import handler

REPO = Path(__file__).resolve().parents[3]
FIXTURE = json.loads((REPO / "tests" / "fixtures" / "braket-reference.json").read_text(encoding="utf-8"))
CONTAINER_URL = os.environ.get("BRAKET_VERIFY_URL")
TOLERANCE = 1e-9
BELL = {"qubits": 2, "gates": [{"gate": "H", "target": 0}, {"gate": "CNOT", "control": 0, "target": 1}], "shots": 100}


def invoke(event):
    if not CONTAINER_URL:
        return handler.lambda_handler(event, None)
    request = urllib.request.Request(CONTAINER_URL, data=json.dumps(event).encode("utf-8"), method="POST")
    with urllib.request.urlopen(request, timeout=60) as reply:
        return json.loads(reply.read())


def post(body):
    reply = invoke({"body": json.dumps(body)})
    return reply["statusCode"], json.loads(reply["body"])


def to_complex(pairs):
    return np.array([complex(re, im) for re, im in pairs])


def equal_up_to_global_phase(a, b):
    pivot = int(np.argmax(np.abs(b)))
    phase = a[pivot] / b[pivot]
    return abs(abs(phase) - 1) < TOLERANCE and np.allclose(a, phase * b, atol=TOLERANCE, rtol=0)


@pytest.mark.parametrize("circuit", FIXTURE["circuits"], ids=lambda circuit: circuit["name"])
def test_matches_reference_fixture(circuit):
    status, body = post(circuit["request"])
    assert status == 200
    assert body["qubits"] == circuit["request"]["qubits"]
    assert equal_up_to_global_phase(to_complex(body["amplitudes"]), to_complex(circuit["amplitudes"]))


def test_tells_bell_phi_plus_from_phi_minus():
    phi_minus = {**BELL, "gates": [BELL["gates"][0], {"gate": "Z", "target": 0}, BELL["gates"][1]]}
    plus = to_complex(post(BELL)[1]["amplitudes"])
    minus = to_complex(post(phi_minus)[1]["amplitudes"])
    assert np.allclose(np.abs(plus) ** 2, np.abs(minus) ** 2)
    assert not equal_up_to_global_phase(plus, minus)


def test_accepts_base64_body():
    encoded = base64.b64encode(json.dumps(BELL).encode("utf-8")).decode("ascii")
    reply = invoke({"body": encoded, "isBase64Encoded": True})
    assert reply["statusCode"] == 200


def h_gates(count):
    return [{"gate": "H", "target": 0} for _ in range(count)]


# Same cases as tests/unit/application/verification-request.schema.test.ts.
INVALID = {
    "0 qubits": {**BELL, "qubits": 0},
    "4 qubits": {**BELL, "qubits": 4},
    "a fractional qubit count": {**BELL, "qubits": 2.5},
    "21 gates": {**BELL, "qubits": 1, "gates": h_gates(21)},
    "0 shots": {**BELL, "shots": 0},
    "1001 shots": {**BELL, "shots": 1001},
    "fractional shots": {**BELL, "shots": 1.5},
    "shots as a string": {**BELL, "shots": "100"},
    "shots as a boolean": {**BELL, "shots": True},
    "an unknown gate": {**BELL, "gates": [{"gate": "T", "target": 0}]},
    "a lowercase gate": {**BELL, "gates": [{"gate": "h", "target": 0}]},
    "a target outside the circuit": {**BELL, "gates": [{"gate": "X", "target": 2}]},
    "a negative target": {**BELL, "gates": [{"gate": "X", "target": -1}]},
    "CNOT with control equal to target": {**BELL, "gates": [{"gate": "CNOT", "control": 1, "target": 1}]},
    "CNOT without control": {**BELL, "gates": [{"gate": "CNOT", "target": 1}]},
    "a control on a single-qubit gate": {**BELL, "gates": [{"gate": "H", "control": 0, "target": 1}]},
    "an unknown top-level field": {**BELL, "device": "arn:aws:braket:::device/qpu"},
    "a missing field": {"qubits": 2, "gates": []},
    "a non-object": "H 0; CNOT 0 1",
}


@pytest.mark.parametrize("body", INVALID.values(), ids=INVALID.keys())
def test_rejects_invalid_request(body):
    status, reply = post(body)
    assert status == 400
    assert reply["error"]


@pytest.mark.parametrize(
    "event",
    [{}, {"body": None}, {"body": "{not json"}, {"body": json.dumps({**BELL, "pad": "x" * handler.MAX_BODY_BYTES})}],
    ids=["no body", "null body", "invalid JSON", "oversized body"],
)
def test_rejects_bad_events(event):
    assert invoke(event)["statusCode"] == 400


def test_uses_the_braket_version_of_the_fixtures():
    pins = (REPO / "scripts" / "braket-reference" / "requirements.txt").read_text(encoding="utf-8")
    assert pins == (Path(handler.__file__).parent / "requirements.txt").read_text(encoding="utf-8")
    assert version("amazon-braket-sdk") == FIXTURE["braketSdkVersion"]
    assert version("amazon-braket-default-simulator") == FIXTURE["defaultSimulatorVersion"]


def test_reads_no_environment_and_calls_no_aws_service():
    source = Path(handler.__file__).read_text(encoding="utf-8")
    for forbidden in ("os.environ", "getenv", "boto3", "AwsDevice", "AwsSession"):
        assert forbidden not in source
