"""Braket verification Lambda (D-30): runs a small circuit on Braket LocalSimulator.

Input is the JSON body of a Lambda function URL event, with the contract in docs/contracts.md
("Braket verification request"). It mirrors src/application/verification-request.schema.ts.
Differences from the Zod schema:
- Python's json keeps 1.0 as a float, so integer fields given as 1.0 are rejected here; Zod accepts them.
- Bodies larger than MAX_BODY_BYTES are rejected before parsing; the browser has no such limit.
- `shots` is validated but not used: the state vector is exact, so the circuit runs with shots=0.

The handler reads no environment variables or secrets, calls no AWS service and has no database access.
"""

import base64
import json

from braket.circuits import Circuit
from braket.devices import LocalSimulator

MIN_QUBITS = 1
MAX_QUBITS = 3
MAX_GATES = 20
MIN_SHOTS = 1
MAX_SHOTS = 1000
SINGLE_QUBIT_GATES = ("H", "X", "Z")
MAX_BODY_BYTES = 8192

REQUEST_FIELDS = {"qubits", "gates", "shots"}
SINGLE_QUBIT_FIELDS = {"gate", "target"}
CNOT_FIELDS = {"gate", "control", "target"}

# Created once per container, so warm invocations reuse it.
SIMULATOR = LocalSimulator("braket_sv")


class InvalidRequest(ValueError):
    pass


def lambda_handler(event, _context):
    try:
        request = parse_request(read_body(event))
    except InvalidRequest as error:
        return response(400, {"error": str(error)})
    return response(200, {"qubits": request["qubits"], "amplitudes": run(request)})


def read_body(event):
    body = event.get("body") if isinstance(event, dict) else None
    if not isinstance(body, str):
        raise InvalidRequest("Request body must be a JSON string")
    raw = base64.b64decode(body) if event.get("isBase64Encoded") else body.encode("utf-8")
    if len(raw) > MAX_BODY_BYTES:
        raise InvalidRequest(f"Request body must be at most {MAX_BODY_BYTES} bytes")
    try:
        return json.loads(raw)
    except (ValueError, UnicodeDecodeError) as error:
        raise InvalidRequest("Request body is not valid JSON") from error


def parse_request(data):
    require_fields(data, REQUEST_FIELDS, "request")
    qubits = require_int(data["qubits"], MIN_QUBITS, MAX_QUBITS, "qubits")
    require_int(data["shots"], MIN_SHOTS, MAX_SHOTS, "shots")
    gates = data["gates"]
    if not isinstance(gates, list) or len(gates) > MAX_GATES:
        raise InvalidRequest(f"gates must be a list of at most {MAX_GATES} gates")
    for index, gate in enumerate(gates):
        parse_gate(gate, qubits, f"gates[{index}]")
    return data


def parse_gate(gate, qubits, where):
    name = gate.get("gate") if isinstance(gate, dict) else None
    if name == "CNOT":
        require_fields(gate, CNOT_FIELDS, where)
        control = require_int(gate["control"], 0, qubits - 1, f"{where}.control")
        target = require_int(gate["target"], 0, qubits - 1, f"{where}.target")
        if control == target:
            raise InvalidRequest(f"{where}: CNOT control and target must differ")
        return
    if name not in SINGLE_QUBIT_GATES:
        raise InvalidRequest(f"{where}.gate must be one of H, X, Z, CNOT")
    require_fields(gate, SINGLE_QUBIT_FIELDS, where)
    require_int(gate["target"], 0, qubits - 1, f"{where}.target")


def require_fields(value, fields, where):
    if not isinstance(value, dict) or set(value) != fields:
        raise InvalidRequest(f"{where} must have exactly the fields {', '.join(sorted(fields))}")


def require_int(value, low, high, where):
    # bool is a subclass of int in Python; JSON true is not a number.
    if type(value) is not int or not low <= value <= high:
        raise InvalidRequest(f"{where} must be an integer from {low} to {high}")
    return value


def to_circuit(request):
    # Identity on every qubit keeps unused qubits in the state vector.
    circuit = Circuit().i(range(request["qubits"]))
    for gate in request["gates"]:
        if gate["gate"] == "CNOT":
            circuit.cnot(gate["control"], gate["target"])
        else:
            getattr(circuit, gate["gate"].lower())(gate["target"])
    return circuit.state_vector()


def run(request):
    result = SIMULATOR.run(to_circuit(request), shots=0).result()
    return [[float(a.real), float(a.imag)] for a in result.values[0]]


def response(status, payload):
    return {
        "statusCode": status,
        "headers": {"content-type": "application/json"},
        "body": json.dumps(payload),
    }
