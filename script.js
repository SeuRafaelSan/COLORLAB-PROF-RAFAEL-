const uploadBtn = document.getElementById('upload-btn');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const uploadArea = document.querySelector('.upload-area');

let image = new Image();

uploadBtn.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = (event) => {
            image.src = event.target.result;
            image.onload = () => {
                canvas.width = image.width;
                canvas.height = image.height;
                ctx.drawImage(image, 0, 0);
                canvas.style.display = 'block';
                uploadArea.style.display = 'none';
            };
        };
        reader.readAsDataURL(file);
    };
    input.click();
});

const brilhoSlider = document.getElementById('brilho');
const contrasteSlider = document.getElementById('contraste');
const realcesSlider = document.getElementById('realces');
const afinaSlider = document.getElementById('afina');
const escalaCinzaSlider = document.getElementById('escala-cinza');
const sepiaSlider = document.getElementById('sepia');
const matizSlider = document.getElementById('matiz');
const vermelhoSlider = document.getElementById('vermelho');
const verdeSlider = document.getElementById('verde');
const azulSlider = document.getElementById('azul');

function applyFilters() {
    ctx.filter = 'none'; // Reset filters before applying new ones
    let filterString = '';
    filterString += `brightness(${brilhoSlider.value}%) `;
    filterString += `contrast(${contrasteSlider.value}%) `;
    filterString += `saturate(${realcesSlider.value}%) `;
    filterString += `grayscale(${escalaCinzaSlider.value}%) `;
    filterString += `sepia(${sepiaSlider.value}%) `;
    filterString += `hue-rotate(${matizSlider.value}deg) `;

    ctx.filter = filterString;
    ctx.drawImage(image, 0, 0);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const r = vermelhoSlider.value / 100;
    const g = verdeSlider.value / 100;
    const b = azulSlider.value / 100;

    for (let i = 0; i < data.length; i += 4) {
        data[i] = data[i] * r;
        data[i + 1] = data[i + 1] * g;
        data[i + 2] = data[i + 2] * b;
    }
    ctx.putImageData(imageData, 0, 0);
}

brilhoSlider.addEventListener('input', applyFilters);
contrasteSlider.addEventListener('input', applyFilters);
realcesSlider.addEventListener('input', applyFilters);
escalaCinzaSlider.addEventListener('input', applyFilters);
sepiaSlider.addEventListener('input', applyFilters);
matizSlider.addEventListener('input', applyFilters);
vermelhoSlider.addEventListener('input', applyFilters);
verdeSlider.addEventListener('input', applyFilters);
azulSlider.addEventListener('input', applyFilters);

const aplicarBtn = document.querySelector('.sidebar-block:nth-of-type(5) button:nth-of-type(6)');
const promptTextarea = document.querySelector('.sidebar-block:nth-of-type(5) textarea');

aplicarBtn.addEventListener('click', async () => {
    const prompt = promptTextarea.value;
    const imageData = canvas.toDataURL('image/png');

    try {
        const response = await fetch('/api/edit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ image: imageData, prompt: prompt })
        });

        const data = await response.json();
        const editedImage = new Image();
        editedImage.src = data.imageUrl;
        editedImage.onload = () => {
            ctx.drawImage(editedImage, 0, 0);
        };
    } catch (error) {
        console.error('Error:', error);
    }
});
