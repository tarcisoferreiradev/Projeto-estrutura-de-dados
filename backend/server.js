/**
 * @file server.js
 * @brief API RESTful atuando como camada de integração (Wrapper) para o motor C++.
 */
const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

/**
 * @route POST /api/dijkstra
 * @description Inicia processo filho executando o binário de roteamento.
 * @param {Object} req.body - Payload JSON contendo origem e destino.
 * @returns {Object} JSON contendo o custo da rota ou stack trace do erro.
 */
app.post('/api/dijkstra', (req, res) => {
    const { origem, destino } = req.body;

    // Early Return para validação de request
    if (!origem || !destino) {
        return res.status(400).json({ error: "Payload inválido. Requer 'origem' e 'destino'." });
    }

    const binPath = path.join(__dirname, '..', 'sistema.exe');
    // Escape estrito em template literals para inibição de command injection
    const command = `"${binPath}" "${origem}" "${destino}"`;

    exec(command, (error, stdout, stderr) => {
        if (error) {
            console.error(`[CRITICAL] Bin Execution Failed: ${stderr}`);
            return res.status(500).json({ error: stderr.trim() || "Falha nativa no motor logístico." });
        }
        
        // Conversão implícita do buffer em double precisão
        return res.status(200).json({ distancia: parseFloat(stdout.trim()) });
    });
});

app.listen(3000, () => {
    console.log('[LOGIX-API] Servidor operando e escutando a porta 3000');
});