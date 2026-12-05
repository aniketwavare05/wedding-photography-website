const PDFDocument = require('pdfkit');

/**
 * Streams a luxury-styled WIDELENSBY AMOL Wedding Photography Brochure PDF
 * directly to the HTTP response using live packages and settings from MongoDB.
 */
function streamBrochurePdf(res, { settings, packages }) {
  const doc = new PDFDocument({ size: 'A4', margin: 48 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    'attachment; filename="WIDELENSBY-AMOL-Wedding-Packages-Brochure.pdf"'
  );

  doc.pipe(res);

  // Warm ivory background
  const drawPageBackground = () => {
    doc.save();
    doc.rect(0, 0, doc.page.width, doc.page.height).fill('#F8F5F0');
    doc.rect(24, 24, doc.page.width - 48, doc.page.height - 48)
      .lineWidth(0.75)
      .stroke('#B89B72');
    doc.restore();
  };

  drawPageBackground();
  doc.on('pageAdded', drawPageBackground);

  // Header
  doc.fillColor('#B89B72').font('Helvetica').fontSize(9).text('LUXURY WEDDING PHOTOGRAPHY & CINEMATOGRAPHY', {
    align: 'center',
    characterSpacing: 2.5
  });
  doc.moveDown(0.5);
  doc.fillColor('#171514').font('Times-Bold').fontSize(28).text(settings.brandName || 'WIDELENSBY AMOL', {
    align: 'center'
  });
  doc.moveDown(0.3);
  doc.fillColor('#574E47').font('Times-Italic').fontSize(13).text(
    `"${settings.hero?.tagline || 'Capturing Love, Creating Timeless Memories.'}"`,
    { align: 'center' }
  );
  doc.moveDown(0.3);
  doc.fillColor('#7B6E63').font('Helvetica').fontSize(9).text(
    settings.hero?.subtitle || 'Wedding Photography | Cinematography | Pre-Wedding Shoots',
    { align: 'center' }
  );

  doc.moveDown(1.2);
  doc.moveTo(80, doc.y).lineTo(doc.page.width - 80, doc.y).lineWidth(0.6).stroke('#D8C8BC');
  doc.moveDown(1.2);

  // Vision & Mission
  doc.fillColor('#B89B72').font('Helvetica-Bold').fontSize(10).text('OUR VISION');
  doc.moveDown(0.2);
  doc.fillColor('#171514').font('Times-Roman').fontSize(11).text(
    settings.visionMission?.visionText ||
      'To become a trusted wedding photography and cinematography brand, capturing genuine emotions and timeless memories.'
  );
  doc.moveDown(0.7);
  doc.fillColor('#B89B72').font('Helvetica-Bold').fontSize(10).text('OUR MISSION');
  doc.moveDown(0.2);
  doc.fillColor('#171514').font('Times-Roman').fontSize(11).text(
    settings.visionMission?.missionText ||
      'To provide creative, professional and personalized photography services while preserving every beautiful moment.'
  );

  doc.moveDown(1.3);
  doc.fillColor('#171514').font('Times-Bold').fontSize(17).text('Curated Wedding Packages', { align: 'center' });
  doc.moveDown(0.8);

  const activePackages = (packages || []).filter((p) => p.isActive !== false);
  for (const pkg of activePackages) {
    if (doc.y > 650) {
      doc.addPage();
    }
    const boxTop = doc.y;
    doc.save();
    doc.roundedRect(48, boxTop, doc.page.width - 96, 18, 3).fill(pkg.isPopular ? '#171514' : '#D8C8BC');
    doc.restore();

    doc
      .fillColor(pkg.isPopular ? '#F8F5F0' : '#171514')
      .font('Helvetica-Bold')
      .fontSize(10)
      .text(
        `${pkg.name.toUpperCase()}   —   ${pkg.priceFormatted}${pkg.isPopular ? '   (MOST POPULAR)' : ''}`,
        58,
        boxTop + 4
      );

    doc.y = boxTop + 26;
    if (pkg.tagline) {
      doc.fillColor('#574E47').font('Times-Italic').fontSize(10).text(pkg.tagline, 58);
      doc.moveDown(0.3);
    }

    const features = pkg.features || [];
    doc.fillColor('#171514').font('Helvetica').fontSize(9.5);
    for (const feat of features) {
      if (doc.y > 740) doc.addPage();
      doc.text(`•  ${feat}`, 64);
    }
    doc.moveDown(0.9);
  }

  // Terms & Conditions
  if (doc.y > 580) doc.addPage();
  doc.moveDown(0.5);
  doc.fillColor('#171514').font('Times-Bold').fontSize(15).text('Terms & Conditions');
  doc.moveDown(0.5);

  for (const section of settings.termsAndConditions || []) {
    if (doc.y > 720) doc.addPage();
    doc.fillColor('#B89B72').font('Helvetica-Bold').fontSize(9.5).text(section.title.toUpperCase());
    doc.moveDown(0.15);
    doc.fillColor('#171514').font('Helvetica').fontSize(9);
    for (const pt of section.points || []) {
      doc.text(`•  ${pt}`, 56);
    }
    doc.moveDown(0.5);
  }

  // Contact Footer
  if (doc.y > 680) doc.addPage();
  doc.moveDown(0.8);
  doc.moveTo(80, doc.y).lineTo(doc.page.width - 80, doc.y).lineWidth(0.6).stroke('#B89B72');
  doc.moveDown(0.8);
  doc.fillColor('#171514').font('Times-Bold').fontSize(13).text('Book Your Wedding Dates', { align: 'center' });
  doc.moveDown(0.3);
  doc.fillColor('#574E47').font('Helvetica').fontSize(10).text(
    `Phone / WhatsApp: ${settings.contact?.phoneDisplay || '+91 92841 72916'}   |   Instagram: ${settings.contact?.instagramHandle || '@widelensby_amol'}`,
    { align: 'center' }
  );
  doc.text(
    `Email: ${settings.contact?.email || 'widelensbyamol@gmail.com'}   |   Location: ${settings.contact?.location || 'Maharashtra, India'}`,
    { align: 'center' }
  );

  doc.end();
}

module.exports = { streamBrochurePdf };
