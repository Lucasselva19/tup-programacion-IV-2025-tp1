import express from 'express';
const app = express();
const PORT = 3000;

app.use(express.json());

const calculos = [];

app.post('/figuras', (req, res) => {
    const { base, altura } = req.body;

    if (typeof base !== 'number' || typeof altura !== 'number' || base <= 0 || altura <= 0) {
        return res.status(400).json({ success: false, mensaje: 'La base y la altura deben ser datos validos.' });
    }

    const perimetro = 2 * (base + altura);
    const area = base * altura;

    const calculo = {
        base,
        altura,
        perimetro,
        area
    };

    calculos.push(calculo);

    res.json({ success: true, data: {
        base,
        altura,
        perimetro,
        area,
    }});
});

app.get('/figuras', (req, res) => {
    const tipoDeRectangulo = calculos.map(c => ({
        ...c,
        tipoRectangulo: c.base === c.altura ? 'cuadrado' : 'rectangulo'
    }));
    res.json({ success: true, data: tipoDeRectangulo });
});

app.listen(PORT, () => {
    console.log(`Servidor Express corriendo en http://localhost:${PORT}`);
});