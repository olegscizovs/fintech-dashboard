import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Transaction } from '../types';
import { generateSignatureKeyPair, signPayload } from './crypto';
import { padZero } from './constants';

interface ExtendedjsPDF extends jsPDF {
  lastAutoTable?: {
    finalY: number;
  };
}

export function sanitizeString(str: string): string {
  return str.replace(/[^a-zA-Z0-9\s.,\-@()/]/g, '');
}

function formatDateTime(isoString: string): string {
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return isoString;
  const dateStr = `${d.getFullYear()}-${padZero(d.getMonth() + 1)}-${padZero(d.getDate())}`;
  const timeStr = `${padZero(d.getHours())}:${padZero(d.getMinutes())}:${padZero(d.getSeconds())}`;
  return `${dateStr} ${timeStr}`;
}

export async function generateTransactionsPDF(
  transactions: Transaction[],
  t: (key: string) => string = (key) => key,
  locale: string = 'en-US'
) {
  const doc = new jsPDF();

  const telemetryPayload = JSON.stringify(
    transactions.map((tx) => ({
      id: tx.id,
      amount: tx.amount,
      type: tx.type,
      category: tx.category,
      date: tx.date,
    }))
  );

  const keyPair = await generateSignatureKeyPair();
  const signature = await signPayload(telemetryPayload, keyPair.privateKey);

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(t('pdfLedgerTitle'), 14, 22);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`${t('pdfExportedOn')}: ${formatDateTime(new Date().toISOString())}`, 14, 30);

  // Sort transactions by date descending to ensure chronological grouping
  const sortedTxs = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Group transactions by month-year
  const groups: { monthYear: string; txs: Transaction[] }[] = [];
  sortedTxs.forEach((tx) => {
    const d = new Date(tx.date);
    const monthYear = d.toLocaleString(locale, { month: 'long', year: 'numeric' });
    let group = groups.find((g) => g.monthYear === monthYear);
    if (!group) {
      group = { monthYear, txs: [] };
      groups.push(group);
    }
    group.txs.push(tx);
  });

  let currentY = 35;
  const pageHeight = doc.internal.pageSize.height || 297;

  groups.forEach((group) => {
    // Check if we need to start a new page for this group section (requires ~35mm space)
    if (currentY > pageHeight - 35) {
      doc.addPage();
      currentY = 20;
    }

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(group.monthYear, 14, currentY);

    const tableData = group.txs.map((tx) => {
      const formattedAmount = tx.amount >= 1e19 ? tx.amount.toExponential(2) : tx.amount.toFixed(2);
      const displayAmount = tx.type === 'INCOME' ? `+${formattedAmount}` : `-${formattedAmount}`;
      return [
        formatDateTime(tx.date),
        sanitizeString(tx.category),
        tx.type === 'INCOME' ? t('inc') : t('exp'),
        displayAmount,
      ];
    });

    autoTable(doc, {
      startY: currentY + 3,
      head: [[t('pdfDateTime'), t('pdfCategory'), t('pdfType'), t('pdfAmount')]],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [229, 193, 88], textColor: [0, 0, 0] },
      didParseCell: (data) => {
        if (data.section === 'body' && data.column.index === 3) {
          const typeVal = data.row.cells[2].text[0];
          const isIncome = typeVal === t('inc');
          if (isIncome) {
            data.cell.styles.textColor = [46, 125, 50]; // Green (Material 800)
            data.cell.styles.fontStyle = 'bold';
          } else {
            data.cell.styles.textColor = [198, 40, 40];  // Red (Material 800)
            data.cell.styles.fontStyle = 'bold';
          }
        }
      }
    });

    currentY = (doc as ExtendedjsPDF).lastAutoTable?.finalY ? (doc as ExtendedjsPDF).lastAutoTable!.finalY + 12 : currentY + 12;
  });

  let lastY = (doc as ExtendedjsPDF).lastAutoTable?.finalY ?? currentY;
  if (lastY > pageHeight - 40) {
    doc.addPage();
    lastY = 20;
  }
  
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(t('pdfSecurityTitle'), 14, lastY + 15);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  const signatureText = `${t('pdfDigitalSignature')}:\n${
    signature.match(/.{1,75}/g)?.join('\n') || signature
  }`;
  doc.text(signatureText, 14, lastY + 20);

  const filename = `fintech_export_${Date.now()}.pdf`;

  if (typeof window !== 'undefined') {
    // Direct Blob download — works cross-browser (Chrome, Firefox, Safari)
    const blob = doc.output('blob');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();

    // Clean up after a short delay to ensure the download starts
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 500);
  } else {
    doc.save(filename);
  }

  return { signature, publicKey: keyPair.publicKey };
}
