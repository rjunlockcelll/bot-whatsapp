const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason
} = require("@whiskeysockets/baileys");

const qrcode = require("qrcode-terminal");
const axios = require("axios");
const fs = require("fs/promises"); // Usando versão Promise do fs
const { execFile } = require('child_process');
const path = require('path');

// ==============================
// CONFIGURAÇÕES PRINCIPAIS
// ==============================
const YTDLP_PATH = path.join(__dirname, 'yt-dlp.exe');
const FFMPEG_PATH = __dirname;

// 🔹 PRIMEIRA OPÇÃO DE DIVULGAÇÃO
const LINK_IMAGEM_ANUNCIO1 = "https://fv5-2.files.fm/thumb_show.php?i=xjfzxuqptp&view&v=1&PHPSESSID=5f975729970c7a88e9257fd3c327a73d7f992f96";
const TEXTO_DIVULGACAO1 = `
🚀 *Servidor para Unlockers*! 🔓
 
Aluguel de ferramentas, ativações de Box e créditos com rapidez e confiança.
 
✅ Ferramentas atualizadas
✅ Ativações rápidas
✅ Créditos para principais marcas
✅ Suporte ágil
✅ Pagamento via PIX
 
🌐 Acesse: mgservetool.com
💼 Para técnicos que buscam economia e agilidade!

📲 Entre no grupo:
https://chat.whatsapp.com/DdXQvfWPtTm8K49EMlkJzu
`;
const HORARIOS_DIVULGACAO1 = ["06:00", "16:00", "23:00"];

// 🔹 SEGUNDA OPÇÃO DE DIVULGAÇÃO
const LINK_IMAGEM_ANUNCIO2 = "https://absolute-aqua-ciqphzrx.edgeone.dev/WhatsApp%20Image%202026-07-22%20at%2022.36.17.jpeg";
const TEXTO_DIVULGACAO2 = `
🌐  Codigo Unitv 🌐
 
🌐 Acesse: mgservetool.com/service/1-mes
`;
const HORARIOS_DIVULGACAO2 = ["07:00", "13:00", "20:00", "23:20"];

const HORARIO_ABRIR = "08:00";
const HORARIO_FECHAR = "18:00";
const VERIFICAR_HORAS = true;
let BLOQUEAR_LINKS = true;
const LIMPAR_APAGADOS = true;
const AVISOS_SEGURANCA = true;

// ==============================
// FUNÇÕES DE DOWNLOAD CORRIGIDAS
// ==============================
function executarProcesso(comando, args, opcoes) {
    return new Promise((resolve, reject) => {
        execFile(comando, args, opcoes, (erro, stdout, stderr) => {
            if (erro) return reject(erro);
            resolve(stdout);
        });
    });
}

async function baixarMP3(link, nomeArquivo = "musica.mp3") {
    const args = [
        link, '--format', 'bestaudio/best', '--extract-audio',
        '--audio-format', 'mp3', '--audio-quality', '320k',
        '--postprocessor-args', '-ab 320k', '--ffmpeg-location', FFMPEG_PATH,
        '--no-check-certificate', '--no-warnings', '-o', nomeArquivo
    ];
    await executarProcesso(YTDLP_PATH, args, { cwd: __dirname });
    return nomeArquivo;
}

async function baixarVIDEO(link, nomeArquivo = "video.mp4") {
    const args = [
        link, '--format', 'best[ext=mp4]/best', '--ffmpeg-location', FFMPEG_PATH,
        '--no-check-certificate', '--no-warnings', '-o', nomeArquivo
    ];
    await executarProcesso(YTDLP_PATH, args, { cwd: __dirname });
    return nomeArquivo;
}

// ==============================
// DIVULGAÇÃO COM HORÁRIOS SEPARADOS
// ==============================
function iniciarDivulgacao(sock) {
    let ultimoEnvio1 = "";
    let ultimoEnvio2 = "";
    console.log("📢 Sistema de divulgação INICIADO!");
    console.log("🖼️ 1ª Divulgação - Horários:", HORARIOS_DIVULGACAO1.join(", "));
    console.log("🖼️ 2ª Divulgação - Horários:", HORARIOS_DIVULGACAO2.join(", "));

    setInterval(async () => {
        const agora = new Date();
        const horaAtual = agora.toLocaleTimeString("pt-BR", { hour: '2-digit', minute: '2-digit' });
        const hoje = agora.toLocaleDateString("pt-BR");

        // Primeira divulgação
        if (HORARIOS_DIVULGACAO1.includes(horaAtual) && ultimoEnvio1 !== hoje + horaAtual) {
            ultimoEnvio1 = hoje + horaAtual;
            console.log(`\n📢 Enviando 1º anúncio às ${horaAtual}...`);

            try {
                const grupos = await sock.groupFetchAllParticipating();
                const listaGrupos = Object.values(grupos).filter(g => g.id.endsWith("@g.us"));
                if (listaGrupos.length === 0) return console.log("❌ Nenhum grupo encontrado!");

                for (const grupo of listaGrupos) {
                    try {
                        await sock.sendMessage(grupo.id, {
                            image: { url: LINK_IMAGEM_ANUNCIO1 },
                            caption: TEXTO_DIVULGACAO1
                        });
                        console.log(`✅ 1º anúncio enviado para: ${grupo.subject}`);
                        await new Promise(r => setTimeout(r, 5000));
                    } catch (e) {
                        console.log(`❌ Erro em ${grupo.subject}:`, e.message);
                    }
                }
            } catch (err) {
                console.error("❌ Erro na 1ª divulgação:", err.message);
            }
        }

        // Segunda divulgação
        if (HORARIOS_DIVULGACAO2.includes(horaAtual) && ultimoEnvio2 !== hoje + horaAtual) {
            ultimoEnvio2 = hoje + horaAtual;
            console.log(`\n📢 Enviando 2º anúncio às ${horaAtual}...`);

            try {
                const grupos = await sock.groupFetchAllParticipating();
                const listaGrupos = Object.values(grupos).filter(g => g.id.endsWith("@g.us"));
                if (listaGrupos.length === 0) return console.log("❌ Nenhum grupo encontrado!");

                for (const grupo of listaGrupos) {
                    try {
                        await sock.sendMessage(grupo.id, {
                            image: { url: LINK_IMAGEM_ANUNCIO2 },
                            caption: TEXTO_DIVULGACAO2
                        });
                        console.log(`✅ 2º anúncio enviado para: ${grupo.subject}`);
                        await new Promise(r => setTimeout(r, 5000));
                    } catch (e) {
                        console.log(`❌ Erro em ${grupo.subject}:`, e.message);
                    }
                }
            } catch (err) {
                console.error("❌ Erro na 2ª divulgação:", err.message);
            }
        }

    }, 60000);
}

// ==============================
// ABRIR/FECHAR GRUPOS
// ==============================
function verificarHorarios(sock) {
    setInterval(async () => {
        const horaAtual = new Date().toLocaleTimeString("pt-BR", { hour: '2-digit', minute: '2-digit' });

        if (horaAtual === HORARIO_ABRIR) {
            try {
                const grupos = await sock.groupFetchAllParticipating();
                for (const id of Object.keys(grupos)) {
                    const eu = grupos[id].participants.find(p => p.id === sock.user.id);
                    if (eu?.admin) {
                        await sock.groupSettingUpdate(id, 'not_announcement');
                        await sock.sendMessage(id, { text: `🌞 *BOM DIA!* Grupo aberto às ${HORARIO_ABRIR}\n✅ Todos podem falar!` });
                    }
                }
            } catch (e) {
                console.error("Erro ao abrir grupos:", e.message);
            }
        }

        if (horaAtual === HORARIO_FECHAR) {
            try {
                const grupos = await sock.groupFetchAllParticipating();
                for (const id of Object.keys(grupos)) {
                    const eu = grupos[id].participants.find(p => p.id === sock.user.id);
                    if (eu?.admin) {
                        await sock.groupSettingUpdate(id, 'announcement');
                        await sock.sendMessage(id, { text: `🌙 *BOA NOITE!* Grupo fechado às ${HORARIO_FECHAR}\n🔒 Apenas ADMs falam!` });
                    }
                }
            } catch (e) {
                console.error("Erro ao fechar grupos:", e.message);
            }
        }
    }, 60000);
}

// ==============================
// INICIAR BOT
// ==============================
async function iniciarBot() {
    const { state, saveCreds } = await useMultiFileAuthState("./auth");

    const sock = makeWASocket({
        auth: state, 
        printQRInTerminal: false, 
        syncFullHistory: false,
        retryRequestDelayMs: 2000, 
        maxMsgRetryCount: 3, 
        markOnlineOnConnect: true
    });

    sock.ev.on("creds.update", saveCreds);

    sock.ev.on("connection.update", async (update) => {
        const { connection, qr, lastDisconnect } = update;

        if (qr) {
            console.log("📱 Escaneie o QR Code abaixo:");
            qrcode.generate(qr, { small: true });
        }

        if (connection === "open") {
            console.log("✅ MGBOT LIGADO COM SUCESSO!");
            setTimeout(() => {
                if (VERIFICAR_HORAS) verificarHorarios(sock);
                iniciarDivulgacao(sock);
            }, 10000);
        }

        if (connection === "close") {
            const motivo = lastDisconnect?.error?.output?.statusCode;
            const deveReconectar = motivo !== DisconnectReason.loggedOut;
            if (deveReconectar) setTimeout(iniciarBot, 3000);
            else console.log("🚪 Apague a pasta 'auth' para reiniciar.");
        }
    });

    // Apagar mensagens removidas
    if (LIMPAR_APAGADOS) {
        sock.ev.on("messages.update", async (updates) => {
            for (const update of updates) {
                if (update.key && update.update?.message === null) {
                    try { 
                        await sock.sendMessage(update.key.remoteJid, { delete: update.key }); 
                    } catch (e) {}
                }
            }
        });
    }

    // ==============================
    // COMANDOS DO BOT
    // ==============================
    sock.ev.on("messages.upsert", async ({ messages }) => {
        const msg = messages[0];
        if (!msg.message || msg.key.fromMe) return;

        const texto = msg.message.conversation || msg.message.extendedTextMessage?.text || "";
        if (!texto) return;
        
        const numero = msg.key.remoteJid;
        const lowerTexto = texto.toLowerCase().trim();
        const ehGrupo = numero.includes("@g.us");
        const remetente = msg.key.participant || msg.key.remoteJid;

        // Bloqueio de links
        if (BLOQUEAR_LINKS && ehGrupo) {
            const regexLink = /(https?:\/\/|www\.|wa\.me|instagram\.com|facebook\.com|t\.me|youtube\.com|youtu\.be|tiktok\.com)/gi;
            if (regexLink.test(texto)) {
                try {
                    await sock.sendMessage(numero, { delete: msg.key });
                    if (AVISOS_SEGURANCA) {
                        await sock.sendMessage(numero, { 
                            text: `⚠️ Links proibidos! 🚫\n@${remetente.split('@')[0]}, mensagem apagada.`, 
                            mentions: [remetente] 
                        });
                    }
                } catch (e) {}
                return;
            }
        }

        // Comandos básicos
        if (lowerTexto === "oi") return sock.sendMessage(numero, { text: "👋 Olá! Eu sou o MGBOT!" });
        if (lowerTexto === "menu") return sock.sendMessage(numero, { text: "🤖 Comandos: oi, menu, dado, mp3, video, cep, dolar, abrir, fechar..." });
        if (lowerTexto === "dado") return sock.sendMessage(numero, { text: `🎲 Você tirou: ${Math.floor(Math.random() * 6) + 1}` });
        if (lowerTexto === "hora") return sock.sendMessage(numero, { text: `⏰ Hora atual: ${new Date().toLocaleTimeString("pt-BR")}` });
        if (lowerTexto === "data") return sock.sendMessage(numero, { text: `📅 Data: ${new Date().toLocaleDateString("pt-BR")}` });

        // Consulta CEP
        if (lowerTexto.startsWith("cep ")) {
            const cep = texto.slice(4).trim().replace(/\D/g, "");
            if (cep.length !== 8) return sock.sendMessage(numero, { text: "❌ Use: cep 72800000" });
            try {
                const res = await axios.get(`https://viacep.com.br/ws/${cep}/json/`);
                if (res.data.erro) throw new Error();
                return sock.sendMessage(numero, { text: `📍 CEP: ${res.data.cep}\nRua: ${res.data.logradouro}\nBairro: ${res.data.bairro}\nCidade: ${res.data.localidade}/${res.data.uf}` });
            } catch { return sock.sendMessage(numero, { text: "❌ CEP não encontrado." }); }
        }

        // Cotação Dólar
        if (lowerTexto === "dolar") {
            try {
                const res = await axios.get("https://economia.awesomeapi.com.br/last/USD-BRL");
                const c = res.data.USDBRL;
                return sock.sendMessage(numero, { text: `💵 Dólar: R$ ${c.bid}\nVariação: ${c.pctChange}%` });
            } catch { return sock.sendMessage(numero, { text: "❌ Erro ao buscar cotação." }); }
        }

        // Baixar MP3
        if (lowerTexto.startsWith("mp3 ")) {
            const link = texto.slice(4).trim();
            if (!link) return sock.sendMessage(numero, { text: "❌ Informe o link! Ex: mp3 https://youtube.com/..." });
            await sock.sendMessage(numero, { text: "🎵 Baixando MP3, aguarde..." });
            try {
                const arq = `musica_${Date.now()}.mp3`;
                await baixarMP3(link, arq);
                await sock.sendMessage(numero, { audio: { url: arq }, mimetype: 'audio/mpeg' });
                // Limpar arquivo após envio
                await fs.unlink(arq).catch(() => {});
            } catch { return sock.sendMessage(numero, { text: "❌ Erro ao baixar MP3." }); }
        }

        // Baixar Vídeo
        if (lowerTexto.startsWith("video ")) {
            const link = texto.slice(6).trim();
            if (!link) return sock.sendMessage(numero, { text: "❌ Informe o link! Ex: video https://youtube.com/..." });
            await sock.sendMessage(numero, { text: "📥 Baixando vídeo, aguarde..." });
            try {
                const arq = `video_${Date.now()}.mp4`;
                await baixarVIDEO(link, arq);
                await sock.sendMessage(numero, { video: { url: arq }, mimetype: 'video/mp4' });
                // Limpar arquivo após envio
                await fs.unlink(arq).catch(() => {});
            } catch { return sock.sendMessage(numero, { text: "❌ Erro ao baixar vídeo." }); }
        }

        // Abrir/Fechar grupo
        if (lowerTexto === "abrir" && ehGrupo) {
            try {
                const info = await sock.groupMetadata(numero);
                if (!info.participants.some(p => p.id === sock.user.id && p.admin)) {
                    return sock.sendMessage(numero, { text: "❌ Preciso ser ADM!" });
                }
                await sock.groupSettingUpdate(numero, 'not_announcement');
                return sock.sendMessage(numero, { text: "🔓 Grupo aberto!" });
            } catch { return sock.sendMessage(numero, { text: "❌ Erro ao abrir." }); }
        }
        if (lowerTexto === "fechar" && ehGrupo) {
            try {
                const info = await sock.groupMetadata(numero);
                if (!info.participants.some(p => p.id === sock.user.id && p.admin)) {
                    return sock.sendMessage(numero, { text: "❌ Preciso ser ADM!" });
                }
                await sock.groupSettingUpdate(numero, 'announcement');
                return sock.sendMessage(numero, { text: "🔒 Grupo fechado!" });
            } catch { return sock.sendMessage(numero, { text: "❌ Erro ao fechar." }); }
        }
    });
}

iniciarBot().catch(err => console.error("❌ ERRO GERAL:", err));