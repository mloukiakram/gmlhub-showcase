import jwt from 'jsonwebtoken';

function getJwtSecret() {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        // Fail closed: never fall back to a known/default secret.
        throw new Error('JWT_SECRET is not configured');
    }
    return secret;
}

export function createToken(payload) {
    return jwt.sign(payload, getJwtSecret(), { expiresIn: '7d' });
}

export function verifyToken(token) {
    try {
        return jwt.verify(token, getJwtSecret());
    } catch (error) {
        return null;
    }
}

export function getTokenFromHeaders(headers) {
    const authHeader = headers.authorization || headers.Authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        return authHeader.substring(7);
    }
    return null;
}

function corsHeaders() {
    // Same-origin by default: only emit CORS headers when ALLOWED_ORIGIN is set.
    const origin = process.env.ALLOWED_ORIGIN;
    if (!origin) return {};
    return {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Pass',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Vary': 'Origin'
    };
}

export function sendResponse(statusCode, data, success = true, message = '') {
    return {
        statusCode,
        headers: { 'Content-Type': 'application/json', ...corsHeaders() },
        body: JSON.stringify({ success, data, message })
    };
}

export function handleCors() {
    return { statusCode: 200, headers: corsHeaders(), body: '' };
}
