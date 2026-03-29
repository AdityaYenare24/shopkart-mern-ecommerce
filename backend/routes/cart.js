const express = require('express');
const router = express.Router();

// Cart is managed client-side in localStorage for this implementation.
// These endpoints can be used for server-side cart sync if needed.

router.get('/', (req, res) => res.json({ message: 'Cart is managed client-side' }));

module.exports = router;
