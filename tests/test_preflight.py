import base64
import json

import httpx
import pytest

from vespera_client.preflight import PATH, PUBLIC, USDC, validate

PAYEE = "0x" + "12" * 20


def challenge(legacy=False, **changes):
    offer = {"scheme": "exact", "network": "eip155:8453", "amount": "30000",
             "asset": USDC, "payTo": PAYEE}
    data = {"x402Version": 2, "resource": {"url": PUBLIC + PATH},
            "accepts": [offer | changes],
            "extensions": {"bazaar": {"schema": {}, "info": {"input": {"method": "POST"}}}}}
    if legacy:
        data["extensions"]["bazaar"] = {"method": "POST", "inputSchema": {}}
    return httpx.Response(402, headers={
        "PAYMENT-REQUIRED": base64.b64encode(json.dumps(data).encode()).decode()
    })


def test_valid_unsigned_challenge():
    validate(challenge(), PAYEE)


def test_flat_bazaar_metadata_requires_upgrade():
    with pytest.raises(ValueError, match="Bazaar"):
        validate(challenge(legacy=True), PAYEE)


@pytest.mark.parametrize("change", [
    {"amount": "30001"}, {"asset": PAYEE}, {"network": "eip155:84532"},
    {"payTo": "0x" + "34" * 20}, {"scheme": "other"},
])
def test_wrong_terms(change):
    with pytest.raises(ValueError):
        validate(challenge(**change), PAYEE)


def test_even_matching_zero_recipient_is_rejected():
    zero = "0x" + "0" * 40
    with pytest.raises(ValueError):
        validate(challenge(payTo=zero), zero)


def test_suspension_is_not_a_challenge():
    with pytest.raises(ValueError):
        validate(httpx.Response(503), PAYEE)
