const mongoose = require('mongoose');
const productionSchema = new mongoose.Schema({
    year: String,
    title: String,
    subtitle: String,
    description: { type: String, default: '' },
    image: String,
    videoUrl: { type: String, default: '' }
});

module.exports = mongoose.model('Production', productionSchema, 'productions');