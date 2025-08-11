import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { Business, Transaction } from '../types';

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

interface ReportFilters {
  dateFrom?: string;
  dateTo?: string;
  transactionType?: 'all' | 'cash-in' | 'cash-out';
  category?: string;
}

export const generatePDFReport = (
  business: Business,
  transactions: Transaction[],
  filters: ReportFilters
) => {
  const doc = new jsPDF();
  
  // Set font for Bengali support
  doc.setFont('helvetica');
  
  // Header with logo placeholder and title
  doc.setFontSize(24);
  doc.setTextColor(41, 128, 185); // Blue color
  doc.text('Cash Pro', 20, 25);
  
  // Business name and report title
  doc.setFontSize(18);
  doc.setTextColor(0, 0, 0);
  doc.text(`${business.name} - Transaction Report`, 20, 45);
  
  // Report generation info
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  const currentDate = new Date().toLocaleDateString('en-GB');
  const currentTime = new Date().toLocaleTimeString('en-GB', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true 
  });
  doc.text(`Generated on: ${currentDate} at ${currentTime}`, 20, 55);
  
  // Add watermark/link
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text('Powered by Cash Pro', 150, 55);
  
  let yPos = 75;
  
  // Filter information
  if (filters.dateFrom || filters.dateTo || filters.transactionType !== 'all' || filters.category) {
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text('Report Filters:', 20, yPos);
    yPos += 10;
    
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    
    if (filters.dateFrom || filters.dateTo) {
      const fromDate = filters.dateFrom || 'Beginning';
      const toDate = filters.dateTo || 'Present';
      doc.text(`Date Range: ${fromDate} to ${toDate}`, 25, yPos);
      yPos += 8;
    }
    
    if (filters.transactionType && filters.transactionType !== 'all') {
      const typeText = filters.transactionType === 'cash-in' ? 'Cash In Only' : 'Cash Out Only';
      doc.text(`Transaction Type: ${typeText}`, 25, yPos);
      yPos += 8;
    }
    
    if (filters.category) {
      doc.text(`Category Filter: ${filters.category}`, 25, yPos);
      yPos += 8;
    }
    
    yPos += 10;
  }
  
  // Summary section
  const totalIn = transactions.filter(t => t.type === 'cash-in').reduce((sum, t) => sum + t.amount, 0);
  const totalOut = transactions.filter(t => t.type === 'cash-out').reduce((sum, t) => sum + t.amount, 0);
  const netBalance = totalIn - totalOut;
  
  // Summary box
  doc.setDrawColor(200, 200, 200);
  doc.setFillColor(248, 249, 250);
  doc.roundedRect(20, yPos, 170, 45, 3, 3, 'FD');
  
  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text('Summary', 25, yPos + 12);
  
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);
  
  // Summary data in columns
  doc.text('Total Transactions:', 25, yPos + 22);
  doc.text(transactions.length.toString(), 80, yPos + 22);
  
  doc.text('Total Cash In:', 25, yPos + 30);
  doc.setTextColor(34, 139, 34); // Green
  doc.text(formatCurrency(totalIn), 80, yPos + 30);
  
  doc.setTextColor(40, 40, 40);
  doc.text('Total Cash Out:', 25, yPos + 38);
  doc.setTextColor(220, 20, 60); // Red
  doc.text(formatCurrency(totalOut), 80, yPos + 38);
  
  // Net balance
  doc.setTextColor(40, 40, 40);
  doc.text('Net Balance:', 120, yPos + 22);
  doc.setTextColor(netBalance >= 0 ? 34 : 220, netBalance >= 0 ? 139 : 20, netBalance >= 0 ? 34 : 60);
  doc.text(formatCurrency(netBalance), 120, yPos + 30);
  
  yPos += 60;
  
  // Transaction details table
  if (transactions.length > 0) {
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text('Transaction Details', 20, yPos);
    yPos += 10;
    
    // Prepare table data
    const tableData = transactions.map((t, index) => [
      (index + 1).toString(),
      t.date.toLocaleDateString('en-GB'),
      t.date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      t.type === 'cash-in' ? 'Cash In' : 'Cash Out',
      formatCurrency(t.amount),
      t.description || '-',
      t.contact || '-',
      t.category || '-',
      t.paymentMode || 'Cash',
      formatCurrency(t.balanceAfter)
    ]);
    
    // Add table
    doc.autoTable({
      startY: yPos,
      head: [['#', 'Date', 'Time', 'Type', 'Amount', 'Description', 'Contact', 'Category', 'Payment', 'Balance']],
      body: tableData,
      styles: { 
        fontSize: 8,
        cellPadding: 3,
        lineColor: [200, 200, 200],
        lineWidth: 0.1
      },
      headStyles: { 
        fillColor: [41, 128, 185],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9
      },
      alternateRowStyles: { 
        fillColor: [248, 249, 250] 
      },
      columnStyles: {
        0: { halign: 'center', cellWidth: 15 },
        1: { cellWidth: 20 },
        2: { cellWidth: 15 },
        3: { cellWidth: 18 },
        4: { halign: 'right', cellWidth: 20 },
        5: { cellWidth: 25 },
        6: { cellWidth: 20 },
        7: { cellWidth: 18 },
        8: { cellWidth: 15 },
        9: { halign: 'right', cellWidth: 20 }
      },
      didParseCell: function(data) {
        // Color code transaction types
        if (data.column.index === 3) {
          if (data.cell.text[0] === 'Cash In') {
            data.cell.styles.textColor = [34, 139, 34];
          } else {
            data.cell.styles.textColor = [220, 20, 60];
          }
        }
        // Color code amounts
        if (data.column.index === 4) {
          const rowData = tableData[data.row.index];
          if (rowData[3] === 'Cash In') {
            data.cell.styles.textColor = [34, 139, 34];
          } else {
            data.cell.styles.textColor = [220, 20, 60];
          }
        }
      }
    });
  } else {
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text('No transactions found for the selected criteria.', 20, yPos);
  }
  
  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Page ${i} of ${pageCount}`, 20, 285);
    doc.text('Generated by Cash Pro', 150, 285);
  }
  
  // Save the PDF
  const fileName = `${business.name.replace(/[^a-zA-Z0-9]/g, '_')}_Report_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
};

export const generateExcelReport = (
  business: Business,
  transactions: Transaction[],
  filters: ReportFilters
) => {
  // Create workbook
  const wb = XLSX.utils.book_new();
  
  // Summary data
  const totalIn = transactions.filter(t => t.type === 'cash-in').reduce((sum, t) => sum + t.amount, 0);
  const totalOut = transactions.filter(t => t.type === 'cash-out').reduce((sum, t) => sum + t.amount, 0);
  const netBalance = totalIn - totalOut;
  
  const summaryData = [
    ['Cash Pro - Transaction Report'],
    ['Business Name', business.name],
    ['Report Generated', new Date().toLocaleDateString('en-GB') + ' ' + new Date().toLocaleTimeString('en-GB')],
    [],
    ['Filter Information'],
    ['Date Range', `${filters.dateFrom || 'Beginning'} to ${filters.dateTo || 'Present'}`],
    ['Transaction Type', filters.transactionType === 'all' ? 'All Types' : 
     filters.transactionType === 'cash-in' ? 'Cash In Only' : 'Cash Out Only'],
    ['Category Filter', filters.category || 'All Categories'],
    [],
    ['Summary'],
    ['Total Transactions', transactions.length],
    ['Total Cash In', totalIn],
    ['Total Cash Out', totalOut],
    ['Net Balance', netBalance],
    [],
    []
  ];
  
  // Transaction data
  const transactionData = [
    ['Transaction Details'],
    ['#', 'Date', 'Time', 'Type', 'Amount', 'Description', 'Contact', 'Category', 'Payment Mode', 'Remark', 'Balance After'],
    ...transactions.map((t, index) => [
      index + 1,
      t.date.toLocaleDateString('en-GB'),
      t.date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      t.type === 'cash-in' ? 'Cash In' : 'Cash Out',
      t.amount,
      t.description || '',
      t.contact || '',
      t.category || '',
      t.paymentMode || 'Cash',
      t.remark || '',
      t.balanceAfter
    ])
  ];
  
  // Combine data
  const allData = [...summaryData, ...transactionData];
  
  // Create worksheet
  const ws = XLSX.utils.aoa_to_sheet(allData);
  
  // Set column widths
  ws['!cols'] = [
    { width: 5 },   // #
    { width: 12 },  // Date
    { width: 8 },   // Time
    { width: 10 },  // Type
    { width: 12 },  // Amount
    { width: 25 },  // Description
    { width: 20 },  // Contact
    { width: 15 },  // Category
    { width: 12 },  // Payment Mode
    { width: 20 },  // Remark
    { width: 15 }   // Balance After
  ];
  
  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(wb, ws, 'Transaction Report');
  
  // Save the file
  const fileName = `${business.name.replace(/[^a-zA-Z0-9]/g, '_')}_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, fileName);
};

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};