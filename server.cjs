const express = require('express');
const app = express();
const port = 3000;
const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');

// Load API key from environment variable
const genAI = new GoogleGenerativeAI(process.env.API_KEY);

app.use(express.static('.'));
app.use(express.json({ limit: '50mb' }));

function fileToGenerativePart(path, mimeType) {
    return {
        inlineData: {
            data: Buffer.from(fs.readFileSync(path)).toString("base64"),
            mimeType
        },
    };
}

app.post('/api/edit', async (req, res) => {
    try {
        const { image, prompt } = req.body;
        const imagePath = 'temp_image.png';

        // Save the base64 image data to a file
        fs.writeFileSync(imagePath, image.split(',')[1], 'base64');

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-image' });
        const imageParts = [
            fileToGenerativePart(imagePath, "image/png"),
        ];

        const result = await model.generateContent([prompt, ...imageParts]);
        const response = await result.response;

        // Assuming the first part of the response is the image
        const image_data = response.candidates[0].content.parts[1].inline_data.data;
        const image_buffer = Buffer.from(image_data, 'base64');
        const editedImagePath = 'edited_image.png';
        fs.writeFileSync(editedImagePath, image_buffer);

        res.json({ imageUrl: editedImagePath });

    } catch (error) {
        console.error(error);
        res.status(500).send('Error processing image with AI');
    }
});

app.listen(port, () => {
    console.log(`Server listening at http://localhost:${port}`);
});
