// Optional real spreadsheet renderer; installed outside the repository for testing.
const path = require('path');
const {createConverter} = require(process.env.OFFICE_KIT_MODULE);
(async () => {
  const converter = await createConverter({fontDirectories:[path.join(process.cwd(),'static/fonts'),'/usr/share/fonts/truetype'],timeoutMs:120000});
  try {
    const images = await converter.renderImages({inputPath:process.argv[2],outputDir:process.argv[3],sheet:'لیست خرید',range:'A1:M10'});
    const pdf = await converter.render({inputPath:process.argv[2],outputPath:process.argv[4]});
    if (images.missingFonts.includes('Vazirmatn') || pdf.missingFonts.includes('Vazirmatn')) throw new Error('Vazirmatn font is missing in renderer');
    console.log(JSON.stringify(images));
  } finally { await converter.dispose(); }
})().catch(error => {console.error(error);process.exitCode=1;});
