const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const outDir = path.resolve(__dirname, '../src/assets/ui/simple_to');

// 1. btn_simple_close_x.png (Circular close X button)
// Coral circle (#FF6B35), 2.5px solid black border (#1C1C1C), inner white circle with black ink 'X'.
execSync(`convert -size 40x40 xc:none \\
  -stroke "#1C1C1C" -strokewidth 2.5 -fill "#FF6B35" \\
  -draw "circle 20,20 20,3" \\
  -stroke "#1C1C1C" -strokewidth 1.5 -fill "#FFFFFF" \\
  -draw "circle 20,20 20,9" \\
  -stroke "#1C1C1C" -strokewidth 2.2 -fill none \\
  -draw "stroke-linecap round line 16.5,16.5 23.5,23.5" \\
  -draw "stroke-linecap round line 23.5,16.5 16.5,23.5" \\
  src/assets/ui/simple_to/btn_simple_close_x.png`);

// 2. arrow_simple_right.png & arrow_simple_left.png (Rounded square with ink arrow and pencil double drop shadow)
execSync(`convert -size 36x36 xc:none \\
  -stroke "#1C1C1C" -strokewidth 2 -fill "#1C1C1C" \\
  -draw "roundrectangle 5,5 34,34 8,8" \\
  -stroke "#1C1C1C" -strokewidth 2 -fill "#FFFFFF" \\
  -draw "roundrectangle 2,2 31,31 8,8" \\
  -stroke "#1C1C1C" -strokewidth 2 -fill none \\
  -draw "stroke-linecap round stroke-linejoin round line 10,16.5 21,16.5 line 17,12.5 21,16.5 line 17,20.5 21,16.5" \\
  src/assets/ui/simple_to/arrow_simple_right.png`);

execSync(`convert src/assets/ui/simple_to/arrow_simple_right.png -flop \\
  src/assets/ui/simple_to/arrow_simple_left.png`);

// 3. icon_simple_book.png (The Orange Book cover, rounded corners with black ink outline)
execSync(`convert src/assets/ui/simple_to/temp_book.png \\
  \\( -size 116x166 xc:black -fill white -draw "roundrectangle 0,0 115,165 14,14" \\) \\
  -alpha off -compose CopyOpacity -composite \\
  src/assets/ui/simple_to/icon_simple_book.png`);

// 4. stars_simple_5.png (5 stars, transparent background)
execSync(`convert src/assets/ui/simple_to/temp_stars.png \\
  -fuzz 14% -transparent white \\
  src/assets/ui/simple_to/stars_simple_5.png`);

// 5. icon_simple_bag.png (Shopping bag with (2) badge)
execSync(`convert src/assets/ui/simple_to/crop_bag_exact.png +repage -crop 30x34+1+3 \\
  -fuzz 12% -transparent white \\
  src/assets/ui/simple_to/icon_simple_bag.png`);

// 6. icon_simple_badge.png (Coral circle with 4 dots)
execSync(`convert src/assets/ui/simple_to/temp_4dots.png \\
  \\( -size 36x36 xc:black -fill white -draw "circle 18,18 18,2" \\) \\
  -alpha off -compose CopyOpacity -composite \\
  src/assets/ui/simple_to/icon_simple_badge.png`);

// 7. icon_simple_lock.png (Coral circle with white lock)
execSync(`convert -size 44x44 xc:none \\
  -stroke "#1C1C1C" -strokewidth 2.5 -fill "#FF6B35" \\
  -draw "circle 22,22 22,4" \\
  -stroke "#FFFFFF" -strokewidth 2 -fill none \\
  -draw "arc 18,12 26,20 180 360" \\
  -stroke "#1C1C1C" -strokewidth 1 -fill "#FFFFFF" \\
  -draw "roundrectangle 16,19 28,30 3,3" \\
  src/assets/ui/simple_to/icon_simple_lock.png`);

// 8. icon_simple_coin.png (Clean yellow coin with 2.5px black ink outline)
execSync(`convert -size 44x44 xc:none \\
  -stroke "#1C1C1C" -strokewidth 2.5 -fill "#FFC02A" -draw "circle 22,22 22,4" \\
  -stroke "#1C1C1C" -strokewidth 1.5 -fill none -draw "circle 22,22 22,10" \\
  src/assets/ui/simple_to/icon_simple_coin.png`);

// 9. icon_simple_heart.png (Clean coral circle with white heart glyph and ink border)
execSync(`convert -size 44x44 xc:none \\
  -stroke "#1C1C1C" -strokewidth 2.5 -fill "#FF6B35" -draw "circle 22,22 22,4" \\
  -stroke "#1C1C1C" -strokewidth 1.5 -fill "#FFFFFF" \\
  -draw "path 'M 22,32 C 15,25 12,20 12,16 C 12,12.5 15,10 18.5,10 C 20.5,10 21.5,11 22,12 C 22.5,11 23.5,10 25.5,10 C 29,10 32,12.5 32,16 C 32,20 29,25 22,32 Z'" \\
  src/assets/ui/simple_to/icon_simple_heart.png`);

// 10. btn_simple_yellow.png (Warm Yellow capsule with 2.5px black border and flat shadow)
execSync(`convert -size 200x60 xc:none \\
  -stroke "#1C1C1C" -strokewidth 2.5 -fill "#FFC02A" \\
  -draw "roundrectangle 3,3 195,55 26,26" \\
  src/assets/ui/simple_to/btn_simple_yellow.png`);

// 11. btn_simple_orange.png (Coral Orange capsule with 2.5px black border and flat shadow)
execSync(`convert -size 200x60 xc:none \\
  -stroke "#1C1C1C" -strokewidth 2.5 -fill "#FF6B35" \\
  -draw "roundrectangle 3,3 195,55 26,26" \\
  src/assets/ui/simple_to/btn_simple_orange.png`);

// 12. btn_simple_blue.png (Sky Blue capsule with 2.5px black border and flat shadow)
execSync(`convert -size 200x60 xc:none \\
  -stroke "#1C1C1C" -strokewidth 2.5 -fill "#61C6FF" \\
  -draw "roundrectangle 3,3 195,55 26,26" \\
  src/assets/ui/simple_to/btn_simple_blue.png`);

// 13. ribbon_simple_banner.png (Clean Coral Orange Header Capsule with flat pencil shadow)
execSync(`convert -size 340x64 xc:none \\
  -stroke "#1C1C1C" -strokewidth 2.5 -fill "#1C1C1C" \\
  -draw "roundrectangle 7,7 335,59 28,28" \\
  -stroke "#1C1C1C" -strokewidth 2.5 -fill "#FF6B35" \\
  -draw "roundrectangle 4,4 332,56 26,26" \\
  src/assets/ui/simple_to/ribbon_simple_banner.png`);

// 14. header_simple_plaque.png (Sky-Blue Header Capsule with flat pencil shadow)
execSync(`convert -size 240x56 xc:none \\
  -stroke "#1C1C1C" -strokewidth 2.5 -fill "#1C1C1C" \\
  -draw "roundrectangle 6,6 236,52 24,24" \\
  -stroke "#1C1C1C" -strokewidth 2.5 -fill "#61C6FF" \\
  -draw "roundrectangle 3,3 233,49 23,23" \\
  src/assets/ui/simple_to/header_simple_plaque.png`);

// 15. search_simple_bar.png (Clean White Search Bar with yellow bottom shadow from reference, with text area cleared for typing)
execSync(`convert src/assets/ui/simple_to/test_search.png \\
  -fuzz 10% -transparent "#FAFAFA" \\
  -fill "#FFFFFF" -draw "rectangle 50,15 240,55" \\
  src/assets/ui/simple_to/search_simple_bar.png`);

// 16. card_simple_blank.png (Clean Paper-White Card with 2.5px black border and flat shadow)
execSync(`convert -size 180x180 xc:none \\
  -stroke "#1C1C1C" -strokewidth 2.5 -fill "#1C1C1C" \\
  -draw "roundrectangle 7,7 175,175 16,16" \\
  -stroke "#1C1C1C" -strokewidth 2.5 -fill "#FFFFFF" \\
  -draw "roundrectangle 4,4 172,172 16,16" \\
  src/assets/ui/simple_to/card_simple_blank.png`);

// 17. card_simple_ribbon.png (Clean White Card with subtle coral-orange top-left notch/accent)
execSync(`convert -size 180x180 xc:none \\
  -stroke "#1C1C1C" -strokewidth 2.5 -fill "#1C1C1C" \\
  -draw "roundrectangle 7,7 175,175 16,16" \\
  -stroke "#1C1C1C" -strokewidth 2.5 -fill "#FFFFFF" \\
  -draw "roundrectangle 4,4 172,172 16,16" \\
  -stroke "#1C1C1C" -strokewidth 2 -fill "#FF6B35" \\
  -draw "roundrectangle 4,4 40,40 16,16" \\
  src/assets/ui/simple_to/card_simple_ribbon.png`);

// 18. panel_simple_frame.png (Sky Blue Window Frame with black outline)
execSync(`convert -size 240x180 xc:none \\
  -stroke "#1C1C1C" -strokewidth 2.5 -fill "#1C1C1C" \\
  -draw "roundrectangle 7,7 235,175 22,22" \\
  -stroke "#1C1C1C" -strokewidth 2.5 -fill "#61C6FF" \\
  -draw "roundrectangle 4,4 232,172 20,20" \\
  src/assets/ui/simple_to/panel_simple_frame.png`);

// Clean up temporary files
const files = fs.readdirSync(outDir);
for (const f of files) {
  if (f.startsWith('temp_') || f.startsWith('debug_') || f.startsWith('test_') || f.startsWith('crop_')) {
    fs.unlinkSync(path.join(outDir, f));
  }
}

console.log('Cleaned up temp files. Final assets ready!');
