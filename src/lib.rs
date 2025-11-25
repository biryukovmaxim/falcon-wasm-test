use wasm_bindgen::prelude::*;
use pqcrypto_falcon::falcon512;
use pqcrypto_traits::sign::{PublicKey, SecretKey, SignedMessage};

// Set up better panic messages
#[wasm_bindgen(start)]
pub fn main() {
    console_error_panic_hook::set_once();
}

#[wasm_bindgen]
pub struct Falcon512Keypair {
    public_key: falcon512::PublicKey,
    secret_key: falcon512::SecretKey,
}

#[wasm_bindgen]
impl Falcon512Keypair {
    #[wasm_bindgen(constructor)]
    pub fn new() -> Result<Falcon512Keypair, JsValue> {
        let (pk, sk) = falcon512::keypair();
        Ok(Falcon512Keypair {
            public_key: pk,
            secret_key: sk,
        })
    }

    #[wasm_bindgen]
    pub fn public_key(&self) -> Vec<u8> {
        self.public_key.as_bytes().to_vec()
    }

    #[wasm_bindgen]
    pub fn secret_key(&self) -> Vec<u8> {
        self.secret_key.as_bytes().to_vec()
    }
}

/// Generate a Falcon-512 keypair
#[wasm_bindgen]
pub fn keypair_falcon512() -> Result<Falcon512Keypair, JsValue> {
    Falcon512Keypair::new()
}

/// Sign a message with Falcon-512
#[wasm_bindgen]
pub fn sign_falcon512(message: &[u8], secret_key: &[u8]) -> Result<Vec<u8>, JsValue> {
    let sk = falcon512::SecretKey::from_bytes(secret_key)
        .map_err(|e| JsValue::from_str(&format!("Invalid secret key: {:?}", e)))?;

    let signed_msg = falcon512::sign(message, &sk);
    Ok(signed_msg.as_bytes().to_vec())
}

/// Verify a Falcon-512 signature
#[wasm_bindgen]
pub fn verify_falcon512(message: &[u8], signature: &[u8], public_key: &[u8]) -> Result<bool, JsValue> {
    let pk = falcon512::PublicKey::from_bytes(public_key)
        .map_err(|e| JsValue::from_str(&format!("Invalid public key: {:?}", e)))?;

    let signed_msg = falcon512::SignedMessage::from_bytes(signature)
        .map_err(|e| JsValue::from_str(&format!("Invalid signature: {:?}", e)))?;

    match falcon512::open(&signed_msg, &pk) {
        Ok(verified_msg) => Ok(verified_msg == message),
        Err(_) => Ok(false),
    }
}

/// Get version info
#[wasm_bindgen]
pub fn version() -> String {
    "Falcon-512 WASM v0.1.0".to_string()
}

// Tests for non-WASM environment
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_falcon_sign_verify() {
        let (pk, sk) = falcon512::keypair();
        let message = b"Hello, Falcon!";

        let signed = falcon512::sign(message, &sk);
        let verified = falcon512::open(&signed, &pk).unwrap();

        assert_eq!(message, verified.as_slice());
    }
}