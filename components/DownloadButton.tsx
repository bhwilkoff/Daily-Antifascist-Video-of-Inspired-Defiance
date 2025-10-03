
import React from 'react';
import jsPDF from 'jspdf';
import type { TalkingPoint } from '../types';

interface DownloadButtonProps {
    talkingPoints: TalkingPoint[];
}

const DownloadButton: React.FC<DownloadButtonProps> = ({ talkingPoints }) => {
    
    const handleDownload = () => {
        const doc = new jsPDF();
        const pageHeight = doc.internal.pageSize.height;
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 15;
        const maxWidth = pageWidth - margin * 2;
        let yPos = margin;

        const addTitle = () => {
             // Main Title
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(22);
            doc.setTextColor(220, 38, 38); // red-600
            doc.text("D.A.V.I.D. Briefing", margin, yPos);
            yPos += 8;

            // Date
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(12);
            doc.setTextColor(156, 163, 175); // gray-400
            doc.text(new Date().toLocaleDateString(), margin, yPos);
            yPos += 15;
        };

        addTitle();

        talkingPoints.forEach((point, index) => {
            // --- 1. Calculate height of all sections for this point ---
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(16);
            const headlineLines = doc.splitTextToSize(`${index + 1}. ${point.headline}`, maxWidth);
            const headlineHeight = headlineLines.length * 7;

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(11);
            const summaryLines = doc.splitTextToSize(point.storySummary + ` [Source: ${point.storyUrl}]`, maxWidth);
            const summaryHeight = summaryLines.length * 5;
            
            doc.setFont('helvetica', 'italic');
            doc.setFontSize(11);
            let takeHeight = 0;
            const bulletPointLines = point.davidTake.map(take => {
                const lines = doc.splitTextToSize(`• ${take}`, maxWidth - 3);
                takeHeight += (lines.length * 5) + 2; // Line height plus padding between bullets
                return lines;
            });

            const estimatedHeight = headlineHeight + summaryHeight + takeHeight + 25; // Extra for headers

            // --- 2. Check for page break BEFORE rendering ---
            if (yPos + estimatedHeight > pageHeight - margin) {
                doc.addPage();
                yPos = margin;
                addTitle();
            }

            // --- 3. Render the content ---
            // Headline
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(16);
            doc.setTextColor(185, 28, 28); // red-700
            doc.text(headlineLines, margin, yPos);
            yPos += headlineHeight + 2;

            // The Story
            yPos += 5;
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(10);
            doc.setTextColor(107, 114, 128); // gray-500
            doc.text("THE STORY", margin, yPos);
            yPos += 5;

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(11);
            doc.setTextColor(31, 41, 55); // gray-800
            doc.text(summaryLines, margin, yPos);
            yPos += summaryHeight;

            // The D.A.V.I.D. Take (as bullet points)
            yPos += 8;
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(10);
            doc.setTextColor(107, 114, 128); // gray-500
            doc.text("THE D.A.V.I.D. TAKE", margin, yPos);
            yPos += 5;
            
            doc.setFont('helvetica', 'italic');
            doc.setFontSize(11);
            doc.setTextColor(31, 41, 55); // gray-800
            
            bulletPointLines.forEach(lines => {
                doc.text(lines, margin + 3, yPos); // Indent bullet points
                yPos += (lines.length * 5) + 2; // Move yPos down for next bullet
            });
            
            yPos += 10; // Extra space for next point
        });

        doc.save(`DAVID-Briefing-${new Date().toISOString().slice(0, 10)}.pdf`);
    };

    return (
        <button
            onClick={handleDownload}
            className="bg-gray-700 hover:bg-gray-600 text-gray-200 font-bold py-2 px-4 rounded-lg shadow-md transition-colors duration-200 ease-in-out text-sm"
        >
            Download PDF
        </button>
    );
};

export default DownloadButton;