const crypto = require('crypto');
const { throwDeprecation } = require('process');
const METHODS = ['MPESA', 'CARD', 'PAYPAL'];
const ref = (prefix) => prefix + crypto.randomBytes(4).toString('hex').toUpperCase();

async function chargeMpesa ({ phone }){ 
    if (!/^254\d{9}$/.test(phone || '')){
        throw new Error('phone must be 254xxxxxxxxx');
    }
    const ok = !phone.endsWith('0');
    return { status: ok ? 'PAID' : 'FAILED', reference: ref('MP'), payer: phone};
}

async function chargeCard({ card_number, expiry, cvv }){
    const digits = String(card_number || '').replace(/\s/g, '');
    if (!/^\d{16}$/.test(digits)) throw new Error('card_number must be 16 digits');
    if(!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry || '')) throw new Error('Expiry needs to be MM/YY');
    if(!/^\d{3,4}$/.test(cvv || ''))throw new Error('cvv must be 3 or 4 digits');
    const ok = !digits.endsWith('0');
    return { status: ok ? 'PAID': 'FAILED', reference: ref('CD'), payer:'****' + digits.slice(-4) };
}

async function chargePaypal({ email }) {
    if (!/^\S+@\S+\. \S+$/.test(email || '')) throw new Error('a valid Paypal email is required');
    const ok = !email.toLowercase().includes('fail');
    return { status: ok ? 'PAID': 'FAILED', reference: ref('PP'), payer: email };
}

const chargers = { MPESA: chargeMpesa, CARD: chargeCard, PAYPAL: chargePaypal};

async function charge(method, details) {
    return chargers[method](details);
}

module.exports = { METHODS, charge}