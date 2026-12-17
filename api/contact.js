const nodemailer = require('nodemailer');

const PROFILS = [
  'Professionnel de santé',
  'Banque de sang ou hôpital',
  'Association de donneurs',
  'Développeur ou health tech',
  'Autre'
];

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  const b = req.body || {};
  // Champ piège : un robot le remplit, un humain ne le voit pas
  if (b.website) return res.status(200).json({ ok: true });

  const nom = String(b.nom || '').trim();
  const email = String(b.email || '').trim();
  const profil = String(b.profil || '').trim();
  const msg = String(b.msg || '').trim();

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  if (!nom || nom.length > 100 || !emailOk || email.length > 150 ||
      !PROFILS.includes(profil) || msg.length < 10 || msg.length > 3000) {
    return res.status(400).json({ ok: false });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD
      }
    });

    await transporter.sendMail({
      from: `GyBlood <${process.env.GMAIL_USER}>`,
      to: process.env.GMAIL_USER,
      replyTo: email,
      subject: `Avis GyBlood (${profil})`,
      text: `Nom : ${nom}\nEmail : ${email}\nProfil : ${profil}\n\n${msg}\n`
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false });
  }
};
