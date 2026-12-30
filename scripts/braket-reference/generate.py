"""Write tests/fixtures/braket-reference.json from Amazon Braket LocalSimulator.

Runs only on this machine: LocalSimulator never calls AWS, and no credentials are read.
Usage (from the repo root):
    python -m pip install -r scripts/braket-reference/requirements.txt
    python scripts/braket-reference/generate.py
"""

import json
from importlib.metadata import version
from pathlib import Path

from braket.circuits import Circuit
from braket.devices import LocalSimulator

FIXTURE = Path(__file__).resolve().parents[2] / "tests" / "fixtures" / "braket-reference.json"
SHOTS = 100
DECIMALS = 12


def h(q):
    return {"gate": "H", "target": q}


def x(q):
    return {"gate": "X", "target": q}


def z(q):
    return {"gate": "Z", "target": q}


def cnot(c, t):
    return {"gate": "CNOT", "control": c, "target": t}


# Every allowed gate on every qubit position, the four Bell states and the request limits.
CIRCUITS = {
    "h": (1, [h(0)]),
    "h_h_is_identity": (1, [h(0), h(0)]),
    "x": (1, [x(0)]),
    "minus_from_x_h": (1, [x(0), h(0)]),
    "minus_from_h_z": (1, [h(0), z(0)]),
    "h_z_h_is_x": (1, [h(0), z(0), h(0)]),
    "bell_phi_plus": (2, [h(0), cnot(0, 1)]),
    "bell_phi_minus": (2, [h(0), z(0), cnot(0, 1)]),
    "bell_psi_plus": (2, [h(0), x(1), cnot(0, 1)]),
    "bell_psi_minus": (2, [h(0), z(0), x(1), cnot(0, 1)]),
    "cnot_control_1_target_0": (2, [x(1), cnot(1, 0)]),
    "empty_three_qubits": (3, []),
    "h_on_qubit_0_of_3": (3, [h(0)]),
    "uniform_three_qubits": (3, [h(0), h(1), h(2)]),
    "ghz": (3, [h(0), cnot(0, 1), cnot(1, 2)]),
    "mixed_three_qubits": (3, [h(0), h(1), z(1), cnot(0, 2), x(2), h(2), cnot(2, 1), z(0)]),
    "twenty_gates": (
        3,
        [h(0), h(1), cnot(0, 2), z(2), x(1), h(2), cnot(1, 0), z(0), h(1), cnot(2, 1),
         x(0), h(0), z(1), cnot(0, 1), h(2), x(2), cnot(2, 0), z(2), h(1), h(0)],
    ),
}


def to_braket(qubits, gates):
    # Identity on every qubit keeps unused qubits in the state vector.
    circuit = Circuit().i(range(qubits))
    for g in gates:
        if g["gate"] == "CNOT":
            circuit.cnot(g["control"], g["target"])
        else:
            getattr(circuit, g["gate"].lower())(g["target"])
    return circuit.state_vector()


def clean(value):
    # Round away float noise and normalize -0.0 so the fixture is stable across machines.
    return round(float(value), DECIMALS) + 0.0


def amplitudes(qubits, gates):
    result = LocalSimulator("braket_sv").run(to_braket(qubits, gates), shots=0).result()
    return [[clean(a.real), clean(a.imag)] for a in result.values[0]]


def main():
    fixture = {
        "generator": "scripts/braket-reference/generate.py",
        "simulator": "LocalSimulator('braket_sv')",
        "braketSdkVersion": version("amazon-braket-sdk"),
        "defaultSimulatorVersion": version("amazon-braket-default-simulator"),
        "qubitOrder": "qubit 0 is the most significant bit of the basis index",
        "amplitudeFormat": "[re, im]",
        "circuits": [
            {
                "name": name,
                "request": {"qubits": qubits, "gates": gates, "shots": SHOTS},
                "amplitudes": amplitudes(qubits, gates),
            }
            for name, (qubits, gates) in CIRCUITS.items()
        ],
    }
    FIXTURE.parent.mkdir(parents=True, exist_ok=True)
    FIXTURE.write_text(json.dumps(fixture, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(CIRCUITS)} circuits to {FIXTURE}")


if __name__ == "__main__":
    main()
