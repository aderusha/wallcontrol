// Shared by the browser and tools/package-builds.py.
const kitRepairs = {
  'Centerpieces/Tool_hooks/1x3 Knipex 3x Pliers Wrench 86-05-[150+180+250].stl':'origin',
  'Centerpieces/Tool_hooks/1x5 12x 3.5mm Needle Files.stl':'origin',
  'Centerpieces/Tool_hooks/2x3 5x 6mm Box Wrench holder.stl':'origin',
  'Centerpieces/Tool_hooks/2x4 3x Sharpie Magnum.stl':'origin',
  'Centerpieces/Tool_hooks/2x5 Wera Kraftform Plus 160i-6.stl':'origin',
  'Centerpieces/Tool_hooks/2x6 Wera HexPlus T-Handle Metric.stl':'origin',
  'Centerpieces/Tool_hooks/4x4 Large Pliers Rack.stl':'origin',
  'Sidepieces/Angle_brackets/3x3 Angle Bracket Flat Left.stl':'winding',
  'Sidepieces/Angle_brackets/3x2 Angle Bracket Flat Left.stl':'winding',
  'Centerpieces/Tool_hooks/2x2_milwaukee_M12_battery_x1.stl':'m12',
  'Centerpieces/Tool_hooks/2x5 Irwin Pliers Crimper Stripper.stl':'irwin'
};
const builds = [
  {
    "id":"driver", "title":"Screwdriver holder", "category":"Drivers & keys","width":4,
    "description":"Organize ten precision drivers in two rows of 10 mm holes.",
    "sides":"L_brackets/2x2 L Bracket Flat",
    "parts":[["Centerpieces/Tool_hooks/2x4 10x 10mm Screwdriver Holder",1,"Tool rack"],["Centerpieces/Spacer_perforated/2x4 Spacer perforated",1,"Back spacer"]],
    "steps":[
      "Check your drivers against a 10 mm hole. The shaft needs to pass through and the handle needs to stop above it.",
      "Stand the perforated spacer upright. Fit its tabs into the vertical row of sockets in the left bracket.",
      "Place the rack with its flat underside down and the taller row of five holes nearest the wall. Fit the rack tabs into the arm, press the right bracket onto both pieces, then seat both hooks in the panel."
    ]
  },
  {
    "id":"clips", "title":"Belt clip hanger", "category":"Storage","width":3,
    "description":"Give tape measures and pocket tools a rail to clip onto.",
    "sides":"Flats/3x0 Flat", "horizontalSides":"Flats/4x0 Flat",
    "parts":[["Centerpieces/Spacer_clip-on/2x3 Spacer clip-on",1,"Clip rail"],["Accessories/4x10x8mm Pin",4,"Connector pins"]],
    "lock":[1,1],
    "steps":[
      "Press four rectangular pins halfway into the clip rail, two per end. Face the recessed side toward the steel so the clip can slip behind the rail.",
      "Fit the rail into the top two sockets of each flat. Fit the locking spacer into the remaining sockets below it, then press the two flats together.",
      "Hook the assembly into the slots and lower it. Turn the lock pin through the middle column until its tip engages the steel panel."
    ]
  },
  {
    "id":"uhook", "title":"30 mm U-hook", "category":"Storage","width":2,
    "description":"Slide a narrow handle into an open-front cradle.",
    "sides":"L_brackets/2x2 L Bracket Flat",
    "parts":[["Centerpieces/U_hooks/2x2 30mm U hook",1,"Open cradle"],["Centerpieces/Spacer_blank/2x2 Spacer blank",1,"Back spacer"]],
    "steps":[
      "Check that the tool fits through the 30 mm opening and has a wider shoulder that can rest on the cradle.",
      "Press the blank spacer into the upright sockets and the U-hook into the forward arm. Point the open end away from the wall.",
      "Align the opposite bracket with all four tabs and press evenly. Hook both sides into the steel and lower the hanger."
    ]
  },
  {
    "id":"double", "title":"Twin hook hanger", "category":"Storage","width":3,
    "description":"Build the locking hanger shown in the introduction.",
    "sides":"L_brackets/2x1 L Bracket Hook",
    "parts":[], "lock":[2,2],
    "steps":[
      "Orient the short arms with their rounded stops pointing up. The rectangular sockets face inward.",
      "Press the four tabs of the locking spacer into the vertical sockets. The spacer face with tabs flush to its surface faces you.",
      "Seat the hooks in slots three intervals apart. Install a lock pin at each outside column, using the lower row if there are two."
    ]
  },
  {
    "id":"shelf", "title":"Small shelf", "category":"Storage","width":4,
    "description":"Make a flat ledge with a pair of angled supports.",
    "sides":"Angle_brackets/2x2 Angle Bracket Flat",
    "parts":[["Centerpieces/Spacer_blank/2x4 Spacer blank",1,"Shelf deck"]],
    "lock":[2,1],
    "steps":[
      "Stand the locking spacer upright and press it into the rear sockets of one bracket.",
      "Lay the blank spacer across the arm. Line up its two tabs with the forward sockets, then press the other bracket onto both pieces.",
      "Seat both brackets in the panel. Install one lock pin through an accessible hole below the shelf."
    ]
  },
  {
    "id":"battery", "title":"M12 battery holder", "category":"Power tools","width":2,
    "description":"Store one Milwaukee M12 battery in a fitted pocket.",
    "sides":"Flats/2x0 Flat",
    "parts":[["Centerpieces/Tool_hooks/2x2_milwaukee_M12_battery_x1",1,"Battery pocket"],["Accessories/4x10x8mm Pin",4,"Connector pins"]],
    "steps":[
      "Locate the two rectangular holes on each side of the pocket. Press one connector halfway into each hole.",
      "Face the pocket opening up and the backs of the hooks toward the panel. Press the left and right flats onto the four connectors.",
      "Insert both hooks in the slots and lower the holder. Check that the pocket is seated and clear of adjacent tools before adding a battery."
    ]
  },
  {
    "id":"quickhook", "title":"Two-piece Quickhook", "category":"Storage", "width":0,
    "description":"Hook a lanyard or a light cord onto a single panel slot.",
    "sides":null, "layout":"quick",
    "parts":[["Quickhooks/Quickhook 2in Medium",1,"2 in medium hook"],
             ["Quickhooks/Quickhook Retainer",1,"Press-fit retainer"]],
    "steps":[
      "Print the hook and its small retainer flat. Keep the rectangular opening at the base clear.",
      "Point the curved stop up. From the flat side, press the retainer tongue through the opening until its shoulder seats against the hook.",
      "Insert the rear catch in one slot and lower it. Check that both sides of the base sit against the steel before adding a light item."
    ]
  },
  {
    "id":"calipers", "title":"150 mm digital calipers", "category":"Hand tools", "width":3,
    "description":"Keep the jaws at the top and the beam clear below the holder.",
    "sides":"L_brackets/2x1 L Bracket Flat", "layout":"caliper", "lock":[2,1,3], "horizontalSides":"Angle_brackets/3x2 Angle Bracket Flat",
    "parts":[["Centerpieces/Tool_hooks/1x3 Chinese Digital Calipers 150mm",1,"Caliper cradle"],
             ["Accessories/4x10x8mm Pin",2,"Connector pins"]],
    "steps":[
      "Check the outline of your calipers against the cradle. Set the flat print-bed face toward the wall and the stepped opening toward you.",
      "Press one rectangular connector halfway into each end. Use the upper arm sockets closest to the wall. Fit the locking spacer upright behind the cradle and press both brackets home.",
      "Seat the catches three intervals apart. Install one pin in the lower right hole so the beam can hang down the middle. Slide the beam in from the front with the display facing you."
    ]
  },
  {
    "id":"gridfinity", "title":"Gridfinity bin shelf", "category":"Storage", "width":4,
    "description":"Put two 1×1 bins or one 1×2 bin within reach of the bench.",
    "sides":"Angle_brackets/2x2 Angle Bracket Flat",
    "parts":[["Centerpieces/Gridfinity/2x4 Gridfinity Frame 1x2",1,"Two-cell frame"],
             ["Centerpieces/Spacer_perforated/2x4 Spacer perforated",1,"Back spacer"]],
    "steps":[
      "Check that the bin feet seat in the two recesses. The frame is two Gridfinity cells wide and spans four Wall Control intervals.",
      "Stand the perforated back upright. Fit the frame across the bracket arms with the stepped recesses facing up. Engage both tabs at each end.",
      "Press the opposite bracket on, then hook the shelf into slots four intervals apart. Add your own bins once the shelf is seated."
    ]
  },
  {
    "id":"impact", "title":"DeWalt DCF923 hanger", "category":"Power tools", "width":3,
    "description":"Cradle a 3/8-inch impact wrench with its handle pointing down.",
    "sides":"Angle_brackets/3x3 Angle Bracket Flat", "lock":[3,2], "photo":true,
    "parts":[["Centerpieces/Tool_hooks/3x3 DeWalt DCF923 3-8 Impact Driver",1,"Fitted cradle"]],
    "steps":[
      "Set the angled supports upright with the long flat edges on top. Orient the cradle with its shaped recess up and the handle opening at the front.",
      "Fit the three tabs along each side into the top row of arm sockets. Capture the locking spacer between the upright legs as you press the second side on.",
      "Seat both catches three intervals apart. Lock the two outer columns in the lowest row. Check that the tool sits in the recess without rocking."
    ]
  },
  {
    "id":"files", "title":"Needle file rack", "category":"Hand tools", "width":5,
    "description":"Keep twelve files with 3.5 mm shafts in an open row.",
    "sides":"L_brackets/2x1 L Bracket Flat",
    "parts":[["Centerpieces/Tool_hooks/1x5 12x 3.5mm Needle Files",1,"Twelve-place rack"],
             ["Centerpieces/Spacer_perforated/2x5 Spacer perforated",1,"Back spacer"]],
    "steps":[
      "Try one file in a slot. Its shaft should pass through and its handle should rest on the rounded seat.",
      "Point the narrow slots forward, with the recessed seats up. Fit the single tab at each end into a short arm and the perforated back into the upright legs.",
      "Press the sidepieces together. Hang the rack five intervals across and leave room below for the longest file."
    ]
  },
  {
    "id":"knipex", "title":"Knipex pliers wrench set", "category":"Hand tools", "width":3,
    "description":"Separate three 86 05 pliers wrenches in 150, 180 and 250 mm sizes.",
    "sides":"Flats/2x0 Flat", "layout":"pinned",
    "parts":[["Centerpieces/Tool_hooks/1x3 Knipex 3x Pliers Wrench 86-05-[150+180+250]",1,"Three-slot block"],
             ["Accessories/4x10x8mm Pin",4,"Connector pins"]],
    "steps":[
      "Stand the block on its flat base. The three openings face up and the straight back faces the panel.",
      "Press two rectangular connectors halfway into each end. Align both sockets of each flat with the pins, keeping the hooks toward the rear.",
      "Slide both hooks down into slots three intervals apart. Match each wrench to its opening and check that the handles clear the tools below."
    ]
  },
  {
    "id":"markers", "title":"Sharpie Magnum rack", "category":"Hand tools", "width":4,
    "description":"Stand three broad markers upright in separate round openings.",
    "sides":"Angle_brackets/2x2 Angle Bracket Flat",
    "parts":[["Centerpieces/Tool_hooks/2x4 3x Sharpie Magnum",1,"Three-marker rack"],
             ["Centerpieces/Spacer_perforated/2x4 Spacer perforated",1,"Back spacer"]],
    "steps":[
      "Test the fit of a capped marker. The cap or barrel shoulder needs to stop at the rim.",
      "Place the three openings on top, with the sloped edge toward you. Press the tabs into the arm sockets and the perforated spacer into the rear sockets.",
      "Close the assembly with the second bracket. Hang it four slot intervals wide and check the clearance below each opening."
    ]
  },
  {
    "id":"hammer", "title":"38 mm hammer hook", "category":"Hand tools", "width":2,
    "description":"Rest a hammer head on the raised front lips with the handle below.",
    "sides":"Angle_brackets/2x2 Angle Bracket Flat", "lock":[2,1],
    "parts":[["Centerpieces/Tool_hooks/2x2 38mm Hammer Hook",1,"Hammer hook"]],
    "steps":[
      "Check the handle against the 38 mm opening. The head must span both arms when the handle is centered.",
      "Point the opening away from the wall and the two stops up. Join the hook and upright locking spacer to one bracket, then press on the second.",
      "Lower the catches into slots two intervals apart. Fit a lock pin in a lower hole before sliding in the handle. Check both sides of the head are supported."
    ]
  },
  {
    "id":"bench", "title":"Lift-out tool caddy", "category":"Storage", "width":7,
    "description":"Take eight small tools to the bench and leave the tray on the wall.",
    "sides":"Angle_brackets/3x3 Angle Bracket Flat", "layout":"tray",
    "parts":[["Centerpieces/Tool_hooks/3x7 Benchtop Hand Tool Holder Tray",1,"Locating tray"],
             ["Centerpieces/Tool_hooks/3x7 Benchtop Hand Tool Holder",1,"Removable holder"],
             ["Centerpieces/Spacer_perforated/3x7 Spacer perforated",1,"Back spacer"]],
    "steps":[
      "Print the shallow tray and the eight-pocket holder separately. Check the length of the tray against your bed before printing.",
      "Turn the shallow recess up. Fit the three tray tabs at each end into the top row of bracket sockets. Install the perforated back between the uprights.",
      "Hang the tray seven intervals across. Set the holder into the recess, pockets up. Leave enough space above to lift the holder out with the tools in it."
    ]
  },
  {
    "id":"kraftform", "title":"Wera Kraftform 160 i/6", "category":"Drivers & keys", "width":5,
    "description":"Keep six insulated screwdrivers in a staggered rack.",
    "sides":"Angle_brackets/2x2 Angle Bracket Flat",
    "parts":[["Centerpieces/Tool_hooks/2x5 Wera Kraftform Plus 160i-6",1,"Six-place rack"],
             ["Centerpieces/Spacer_perforated/2x5 Spacer perforated",1,"Back spacer"]],
    "steps":[
      "Check the six handle seats against your drivers. Arrange the tools so their handles clear one another in the staggered rows.",
      "Put the recessed seats on top and the open slots at the front. Fit both end tabs in the arms and the perforated spacer in the upright sockets.",
      "Seat the hanger five intervals across. Fill the rear row first, then slide the remaining drivers into the front slots."
    ]
  },
  {
    "id":"honeycomb", "title":"Honeycomb adapter", "category":"Storage", "width":4,
    "description":"Add a small Honeycomb Storage Wall tile without changing panels.",
    "sides":"Flats/4x0 Flat", "layout":"tile",
    "parts":[["Centerpieces/Honeycomb_Storage_Wall/4x4 Honeycomb Storage Wall",1,"4×4 honeycomb tile"]],
    "steps":[
      "Face the recessed honeycomb openings toward you. The four tabs along each edge sit toward the steel.",
      "Line up all four tabs with the sockets in one flat. Press straight along the edge, then repeat on the other side. No loose connectors are needed.",
      "Hook the flats into columns four intervals apart. Lower both sides together and check the fit of a compatible honeycomb insert."
    ]
  },
  {
    "id":"ratchet", "title":"Milwaukee M12 ratchet", "category":"Power tools", "width":2,
    "description":"Hang a 3/8-inch M12 FUEL cordless ratchet by its head.",
    "sides":"L_brackets/2x2 L Bracket Flat", "mount":"underside",
    "parts":[["Centerpieces/Tool_hooks/2x2 Milwaukee 3-8 Cordless Ratchet",1,"Ratchet cradle"],
             ["Centerpieces/Spacer_perforated/2x2 Spacer perforated",1,"Back spacer"]],
    "steps":[
      "Check that your ratchet body fits between the two cheeks and its head rests on the shoulders.",
      "Face the channel forward with the flat print-bed face up and the cheeks hanging below the arms. Fit the side tabs into the arm sockets. Place the perforated spacer upright at the back.",
      "Press the opposite bracket onto both pieces. Seat the hanger two intervals across and slide the handle into the opening from the front."
    ]
  },
  {
    "id":"wrenches", "title":"Five box wrenches", "category":"Hand tools", "width":3,
    "description":"Organize five slim wrench shanks in individual 6 mm slots.",
    "sides":"Angle_brackets/2x2 Angle Bracket Flat",
    "parts":[["Centerpieces/Tool_hooks/2x3 5x 6mm Box Wrench holder",1,"Slotted comb"],
             ["Centerpieces/Spacer_perforated/2x3 Spacer perforated",1,"Back spacer"]],
    "steps":[
      "Measure the thickness of each shank where it will sit. The 6 mm dimension describes the slot width, independent of the wrench size.",
      "Turn the teeth toward you. Put both end tabs in the arm sockets and the back spacer in the upright sockets of the same bracket. Press on the other bracket.",
      "Seat the hanger three intervals across. Slide the shanks into the slots and check that each box end rests on both adjacent teeth."
    ]
  },
  {
    "id":"tkeys", "title":"Metric T-handle rack", "category":"Drivers & keys", "width":6,
    "description":"Give seven Wera Hex-Plus T-handles room to clear the wall.",
    "sides":"Angle_brackets/2x3 Angle Bracket Flat", "offset":1,
    "parts":[["Centerpieces/Tool_hooks/2x6 Wera HexPlus T-Handle Metric",1,"Seven-place rack"],
             ["Centerpieces/Spacer_perforated/2x6 Spacer perforated",1,"Back spacer"]],
    "steps":[
      "Use the three-unit arms to make space for the crossbars. Check that the rack slots suit the metric Wera 5023450001 set.",
      "Face the slots forward and their recessed seats up. Use the outer two sockets on each arm, leaving the one nearest the wall empty. Fit the back spacer between the uprights.",
      "Seat the hooks six intervals apart. Insert one driver at a time and check each handle clears the panel and its neighbors."
    ]
  },
  {
    "id":"mallet", "title":"Halder SECURAL mallet", "category":"Hand tools", "width":3,
    "description":"Support the two ends of the mallet head in a shaped saddle.",
    "sides":"Angle_brackets/2x2 Angle Bracket Flat",
    "parts":[["Centerpieces/Tool_hooks/3x1 Halder Secural",1,"SECURAL saddle"],
             ["Centerpieces/Spacer_perforated/2x3 Spacer perforated",1,"Back spacer"]],
    "steps":[
      "Use the 2×3 back spacer. The saddle file says 3×1, but the part spans three intervals and has two tabs at each end.",
      "Keep the curved seats on top with the opening forward. Fit the tabs in the arms, then fit the rear spacer and press both brackets together.",
      "Hang the assembly three intervals across. Lower the mallet into the curved seats with the handle hanging between them."
    ]
  },
  {
    "id":"irwin", "title":"Wire stripper and crimper", "category":"Hand tools", "width":5,
    "description":"Pair two Irwin wiring tools in a rack with printed labels.",
    "sides":"Angle_brackets/2x2 Angle Bracket Flat",
    "parts":[["Centerpieces/Tool_hooks/2x5 Irwin Pliers Crimper Stripper",1,"Labeled double cradle"],
             ["Centerpieces/Spacer_perforated/2x5 Spacer perforated",1,"Back spacer"]],
    "steps":[
      "Check the profiles of the two tools against the recesses. Place the printed labels along the back so you can read them from above.",
      "Point both openings outward. Join the cradle to the two arm sockets of one bracket and the perforated spacer to its vertical sockets.",
      "Fit the other bracket and seat the hooks five intervals apart. Put the stripper in the left opening and the crimper in the right."
    ]
  },
  {
    "id":"pliers", "title":"Large pliers organizer", "category":"Hand tools", "width":4,
    "description":"Separate four pairs of pliers in a deep divided rack.",
    "sides":"Angle_brackets/2x4 Angle Bracket Inverted Flat", "mount":"reversed",
    "parts":[["Centerpieces/Tool_hooks/4x4 Large Pliers Rack",1,"Four-pocket rack"],
             ["Centerpieces/Spacer_blank/2x4 Spacer blank",1,"Back spacer"]],
    "steps":[
      "Check the width of the handles against the four pockets. Leave room above the rack to lift each tool out.",
      "Fit the 2×4 back between the uprights. Keep the arms at the bottom and the hooks pointing up. Press the rack into the four sockets on each arm, with its tall wall toward the panel and the low edge facing you.",
      "Press the brackets onto the tabs evenly. Seat the hooks four intervals apart and try one pair of pliers before filling the remaining pockets."
    ]
  },
  {
    "id":"dual", "title":"Double U-hook", "category":"Storage", "width":4,
    "description":"Keep two handled tools side by side in 42.5 mm openings.",
    "sides":"Angle_brackets/2x2 Angle Bracket Flat",
    "parts":[["Centerpieces/U_hooks/2x4 2x 42.5mm U hooks",1,"Twin cradle"],
             ["Centerpieces/Spacer_blank/2x4 Spacer blank",1,"Back spacer"]],
    "steps":[
      "Check both handles against the openings. Each tool needs a shoulder wider than 42.5 mm to rest on the cradle.",
      "Point the two open ends away from the wall. Fit the tabs into the arms and the solid back into the vertical sockets. Press on the opposite bracket.",
      "Mount the hanger four intervals across. Slide the handles in from the front and check that the two heads clear each other."
    ]
  },
  {
    "id":"gridfinity-3x2", "title":"Gridfinity 3×2 locking shelf", "category":"Storage", "width":6,
    "description":"Mount a six-cell Gridfinity frame three bins wide and two deep. Two pins secure the back to the panel.",
    "sides":"Angle_brackets/2x4 Angle Bracket Flat", "lock":[2,2],
    "parts":[["Centerpieces/Gridfinity/4x6 Gridfinity Frame 2x3",1,"Six-cell frame"]],
    "steps":[
      "Choose the locking spacer for your panel. The frame filename counts depth first. Its 2×3 grid gives you two rows of three cells.",
      "Stand the locking spacer upright in the rear sockets of one bracket. Face the stepped bin recesses up and press the four tabs on one end of the frame into the arm. Fit the second bracket onto the opposite ends.",
      "Seat the hooks six slot intervals apart. From below the frame, turn a lock pin into each outer hole in the lowest row with a ¼-inch square drive. Stop as soon as each tip engages the steel panel.",
      "Check the shelf is seated, then lower your bins into the recesses. Allow space above the frame to lift the bins out."
    ]
  }
];

function buildList(build, horizontal) {
  const side = horizontal && build.horizontalSides ? build.horizontalSides : build.sides;
  const rows = side ? ['Left','Right'].map(hand => ['Sidepieces/'+side+' '+hand, 1, hand+' sidepiece']) : [];
  rows.push(...build.parts);
  if (build.lock) {
    const height = horizontal ? build.lock[2] || Math.max(2,build.lock[0]) : build.lock[0];
    const folder = horizontal ? 'Locking_spacer_for_horizontal_Wall_Control' : 'Locking_spacer';
    const filename = height+'x'+build.width+' Locking Spacer'+(horizontal?' for horizontal Wall Control':'');
    rows.push(['Centerpieces/'+folder+'/'+filename, 1, 'Locking spacer'],
              ['Accessories/8mm Lock Pin', build.lock[1], build.lock[1] === 1 ? 'Lock pin' : 'Lock pins']);
  }
  return rows.map(([file,quantity,role]) => ({file:file+'.stl',quantity,role,repair:kitRepairs[file+'.stl']}));
}
