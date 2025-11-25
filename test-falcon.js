// test-falcon.js - Node.js test script
// Run with: node test-falcon.js

const fs = require('fs');
const path = require('path');

async function testFalcon() {
    console.log('🔐 Falcon WASM Test Suite\n');
    console.log('=' .repeat(50));

    try {
        // Import the WASM module
        // Adjust the path to your generated files
        const wasmModule = await import('./pkg/falcon_wasm_test.js');

        console.log('\n✓ WASM module loaded');
        console.log('Version:', wasmModule.version());

        // Test 1: Key Generation
        console.log('\n📝 Test 1: Key Generation');
        console.log('-'.repeat(50));

        const keypair = wasmModule.keypair_falcon512();
        const publicKey = keypair.public_key();
        const secretKey = keypair.secret_key();

        console.log(`✓ Public key generated: ${publicKey.length} bytes`);
        console.log(`✓ Secret key generated: ${secretKey.length} bytes`);
        console.log(`  Public key (hex): ${Buffer.from(publicKey.slice(0, 32)).toString('hex')}...`);

        // Test 2: Sign a message
        console.log('\n📝 Test 2: Message Signing');
        console.log('-'.repeat(50));

        const message = Buffer.from('Hello, Falcon WASM! This is a test message.');
        console.log(`Message: "${message.toString()}"`);
        console.log(`Message length: ${message.length} bytes`);

        const signature = wasmModule.sign_falcon512(message, secretKey);
        console.log(`✓ Signature created: ${signature.length} bytes`);
        console.log(`  Signature (hex): ${Buffer.from(signature.slice(0, 32)).toString('hex')}...`);

        // Test 3: Verify the signature (should pass)
        console.log('\n📝 Test 3: Signature Verification (Valid)');
        console.log('-'.repeat(50));

        const isValid = wasmModule.verify_falcon512(message, signature, publicKey);
        console.log(`Verification result: ${isValid ? '✓ VALID' : '✗ INVALID'}`);

        if (!isValid) {
            throw new Error('Valid signature was rejected!');
        }

        // Test 4: Verify with wrong message (should fail)
        console.log('\n📝 Test 4: Signature Verification (Invalid)');
        console.log('-'.repeat(50));

        const wrongMessage = Buffer.from('Wrong message');
        const shouldBeInvalid = wasmModule.verify_falcon512(wrongMessage, signature, publicKey);
        console.log(`Verification result: ${shouldBeInvalid ? '✗ VALID (ERROR!)' : '✓ INVALID (correct)'}`);

        if (shouldBeInvalid) {
            throw new Error('Invalid signature was accepted!');
        }

        // Test 5: Multiple signatures
        console.log('\n📝 Test 5: Multiple Signatures');
        console.log('-'.repeat(50));

        const messages = [
            'First message',
            'Second message',
            'Third message with émojis 🚀🔐',
        ];

        for (let i = 0; i < messages.length; i++) {
            const msg = Buffer.from(messages[i]);
            const sig = wasmModule.sign_falcon512(msg, secretKey);
            const valid = wasmModule.verify_falcon512(msg, sig, publicKey);
            console.log(`Message ${i + 1}: ${valid ? '✓' : '✗'} ${messages[i]}`);

            if (!valid) {
                throw new Error(`Signature ${i + 1} verification failed!`);
            }
        }

        // Test 6: Different keypairs
        console.log('\n📝 Test 6: Cross-Verification Test');
        console.log('-'.repeat(50));

        const keypair2 = wasmModule.keypair_falcon512();
        const publicKey2 = keypair2.public_key();

        const crossVerify = wasmModule.verify_falcon512(message, signature, publicKey2);
        console.log(`Signature from keypair1 verified with keypair2: ${crossVerify ? '✗ VALID (ERROR!)' : '✓ INVALID (correct)'}`);

        if (crossVerify) {
            throw new Error('Signature verified with wrong public key!');
        }

        // Clean up
        keypair.free();
        keypair2.free();

        // Final summary
        console.log('\n' + '='.repeat(50));
        console.log('🎉 ALL TESTS PASSED!');
        console.log('='.repeat(50));
        console.log('\n✓ Key generation works');
        console.log('✓ Signing works');
        console.log('✓ Verification works');
        console.log('✓ Invalid signatures are rejected');
        console.log('✓ Wrong public keys are rejected');
        console.log('\nYour Falcon WASM implementation is working correctly! 🚀\n');

    } catch (error) {
        console.error('\n' + '='.repeat(50));
        console.error('❌ TEST FAILED');
        console.error('='.repeat(50));
        console.error('Error:', error.message);
        console.error('\nStack trace:');
        console.error(error.stack);
        process.exit(1);
    }
}

// Run the tests
testFalcon().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});