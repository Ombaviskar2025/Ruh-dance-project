const upload = require('../middleware/multer');
const express = require('express');
const router = express.Router();
const Production = require('../models/Production');
const { protect, admin } = require('../middleware/authMiddleware');

const DEFAULT_PRODUCTIONS = [
    {
        title: "Antar-Yatra",
        subtitle: "The Inner Journey",
        year: "2024",
        description: "",
        image: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&q=80",
        videoUrl: ""
    },
    {
        title: "Dhvani",
        subtitle: "The Sound of Silence",
        year: "2025",
        description: "",
        image: "https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=800&q=80",
        videoUrl: ""
    },
    {
        title: "Prana",
        subtitle: "Breath of Life",
        year: "Upcoming",
        description: "",
        image: "https://images.unsplash.com/photo-1535525153412-5a42439a210d?auto=format&fit=crop&w=800&q=80",
        videoUrl: ""
    }
];

// 1. GET all productions (auto-seeds defaults on first run so Admin can edit them)
router.get('/', async (req, res) => {
    try {
        let allProductions = await Production.find();
        if (allProductions.length === 0) {
            allProductions = await Production.insertMany(DEFAULT_PRODUCTIONS);
        }
        res.status(200).json({ productions: allProductions });
    } catch (error) {
        res.status(500).json({ message: "Error fetching from database", error });
    }
});

const prodUpload = upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'video', maxCount: 1 }
]);

// 2. POST a new production
router.post('/', protect, admin, prodUpload, async (req, res) => {
    try {
        let imageUrl = req.body.imageUrl || req.body.image || '';
        const imageFile = req.files && req.files.image && req.files.image[0];
        if (imageFile) {
            imageUrl = await upload.saveMedia(imageFile.buffer, imageFile.originalname, imageFile.mimetype);
        }

        let videoUrl = req.body.videoUrl || '';
        const videoFile = req.files && req.files.video && req.files.video[0];
        if (videoFile) {
            videoUrl = await upload.saveMedia(videoFile.buffer, videoFile.originalname, videoFile.mimetype);
        }

        const production = new Production({
            year: req.body.year,
            title: req.body.title,
            subtitle: req.body.subtitle,
            description: req.body.description || '',
            image: imageUrl,
            videoUrl,
        });

        const newProd = await production.save();
        res.status(201).json(newProd);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 3. UPDATE a production
router.put('/:id', protect, admin, prodUpload, async (req, res) => {
    try {
        const updatedData = {
            year: req.body.year,
            title: req.body.title,
            subtitle: req.body.subtitle,
            description: req.body.description !== undefined ? req.body.description : '',
        };

        const imageFile = req.files && req.files.image && req.files.image[0];
        if (imageFile) {
            updatedData.image = await upload.saveMedia(imageFile.buffer, imageFile.originalname, imageFile.mimetype);
        } else if (req.body.imageUrl !== undefined) {
            updatedData.image = req.body.imageUrl;
        } else if (req.body.image !== undefined) {
            updatedData.image = req.body.image;
        }

        const videoFile = req.files && req.files.video && req.files.video[0];
        if (videoFile) {
            updatedData.videoUrl = await upload.saveMedia(videoFile.buffer, videoFile.originalname, videoFile.mimetype);
        } else if (req.body.videoUrl !== undefined) {
            updatedData.videoUrl = req.body.videoUrl;
        }

        const production = await Production.findByIdAndUpdate(req.params.id, updatedData, { new: true });
        if (!production) return res.status(404).json({ message: "Production not found" });
        res.json(production);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 4. DELETE a production
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const deletedProd = await Production.findByIdAndDelete(req.params.id);
        if (!deletedProd) return res.status(404).json({ message: "Production not found" });
        res.json({ message: "Production deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
