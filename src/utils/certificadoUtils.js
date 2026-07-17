import { jsPDF } from 'jspdf';

export async function gerarCertificadoPDF({ nomeAluno, nomeCurso, nomeEducador, cargaHoraria, acertos, certificadoHash }) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();

  doc.setFillColor(10, 14, 30);
  doc.rect(0, 0, W, H, 'F');

  doc.setFillColor(6, 182, 212);
  doc.rect(0, 0, W, 6, 'F');
  doc.rect(0, H - 6, W, 6, 'F');
  doc.rect(0, 0, 6, H, 'F');
  doc.rect(W - 6, 0, 6, H, 'F');

  doc.setDrawColor(6, 182, 212);
  doc.setLineWidth(0.4);
  doc.rect(10, 10, W - 20, H - 20);

  doc.setTextColor(6, 182, 212);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('PLATAFORMA EDUCONNECT  •  ODS 4 — EDUCAÇÃO DE QUALIDADE', W / 2, 22, { align: 'center' });

  doc.setFontSize(28);
  doc.setTextColor(255, 255, 255);
  doc.text('🎓', W / 2, 40, { align: 'center' });

  doc.setFontSize(32);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('CERTIFICADO DE CONCLUSÃO', W / 2, 60, { align: 'center' });

  doc.setDrawColor(6, 182, 212);
  doc.setLineWidth(0.6);
  doc.line(W / 2 - 60, 65, W / 2 + 60, 65);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(180, 190, 210);
  doc.text('Certificamos que o aprendiz', W / 2, 80, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(6, 182, 212);
  doc.text(nomeAluno || '—', W / 2, 96, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(180, 190, 210);
  doc.text('concluiu com êxito o curso livre de qualificação profissional', W / 2, 110, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  const cursoLines = doc.splitTextToSize(`"${nomeCurso || '—'}"`, W - 60);
  doc.text(cursoLines, W / 2, 124, { align: 'center' });

  const afterCurso = 124 + cursoLines.length * 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(180, 190, 210);
  doc.text(`Ministrado pelo educador responsável: ${nomeEducador || '—'}`, W / 2, afterCurso + 6, { align: 'center' });
  doc.text(`Carga horária: ${cargaHoraria || '—'} horas  •  Nota na avaliação: ${acertos || '—'}/10`, W / 2, afterCurso + 14, { align: 'center' });

  const hoje = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  doc.setFontSize(11);
  doc.setTextColor(120, 140, 170);
  doc.text(`Emitido em ${hoje}`, W / 2, H - 28, { align: 'center' });

  const qrSize = 28;
  const qrX = W - qrSize - 18;
  const qrY = H - qrSize - 18;

  if (certificadoHash) {
    const validationUrl = `${window.location.origin}/validar-certificado/${certificadoHash}`;
    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(validationUrl)}&color=06b6d4&bgcolor=0a0e1e`;

    try {
      const response = await fetch(qrApiUrl);
      const blob = await response.blob();
      const imgData = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      });

      doc.addImage(imgData, 'PNG', qrX, qrY, qrSize, qrSize);

      doc.setFontSize(7);
      doc.setTextColor(100, 120, 150);
      doc.text('Escaneie para', qrX + qrSize / 2, qrY - 5, { align: 'center' });
      doc.text('validar autenticidade', qrX + qrSize / 2, qrY - 2, { align: 'center' });

      doc.setFontSize(7);
      doc.setTextColor(80, 100, 130);
      const shortHash = certificadoHash.substring(0, 18) + '...';
      doc.text(`Hash: ${shortHash}`, W / 2, H - 23, { align: 'center' });
    } catch {
      doc.setFontSize(7);
      doc.setTextColor(100, 120, 150);
      doc.text(`Código: ${certificadoHash}`, W / 2, H - 23, { align: 'center' });
    }
  }

  doc.setDrawColor(100, 120, 150);
  doc.setLineWidth(0.4);
  const sigX = certificadoHash ? W / 2 - 20 : W / 2;
  doc.line(sigX - 40, H - 20, sigX + 40, H - 20);
  doc.setFontSize(10);
  doc.setTextColor(120, 140, 170);
  doc.text('EduConnect Board  •  Validação Digital Auditável', sigX, H - 16, { align: 'center' });

  const fileName = `Certificado_${(nomeAluno || 'aluno').replace(/\s+/g, '_')}_${(nomeCurso || 'curso').replace(/\s+/g, '_')}.pdf`;
  doc.save(fileName);
}
