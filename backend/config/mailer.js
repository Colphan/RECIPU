const nodemailer=require('nodemailer');
const transporter=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT),secure:process.env.SMTP_SECURE==='true',auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}});
async function enviarEnlace(correo,tipo,token){
 const url=new URL('/cuenta.html',process.env.APP_URL);url.searchParams.set('modo',tipo);url.hash=token;
 const asunto=tipo==='verificar'?'Verificá tu cuenta RECIPU':'Restablecé tu contraseña RECIPU';
 await transporter.sendMail({from:{name:'RECIPU',address:process.env.SMTP_USER},to:correo,subject:asunto,text:`${asunto}\n\n${url.href}\n\nEste enlace vence en ${tipo==='verificar'?'24 horas':'30 minutos'}. Si no solicitaste esta acción, ignorá este mensaje.`});
}
module.exports={enviarEnlace};
