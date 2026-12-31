// Visible details only. Reviewed with GPT-6 Luna on 2026-12-31, not the capture date.
// Match the entire provider URL, including any revision. A gallery slot alone
// can point to a different photo. Keep this in the lazy venue panel.
const rec = "https://prod-rec-tech-img-bucket-8656aa2.s3.us-west-1.amazonaws.com/";
const padel = "https://cdn.playtomic.io/tenants/";
const notes = new Map<string, string>([
  // Alice Marble
  [`${rec}location-81cd2b08-8ea6-40ee-8c89-aeba92506576/gallery/mainGallery.jpg`, "The courts share an open space with no fence between the adjacent nets."],
  [`${rec}location-81cd2b08-8ea6-40ee-8c89-aeba92506576/gallery/smallGallery1.jpg`, "Steps and a handrail run beside the Alice Marble Tennis Courts sign."],
  [`${rec}location-81cd2b08-8ea6-40ee-8c89-aeba92506576/gallery/smallGallery2.jpg?1712168739711`, "Nets line up across adjacent courts, with trees beyond the fence."],
  // Alta Plaza
  [`${rec}organization-17380e28-7e02-4b52-82c5-fab18557fd7a/uploads/1789080520689.jpeg?1789080520697`, "Blue court surface has green borders, white lines, and fencing along the sides."],
  // Balboa
  [`${rec}location-c41c7b8f-cb09-415a-b8ea-ad4b82d792b9/gallery/mainGallery.jpg`, "A fenced court is seen beyond ornamental grasses and a lawn."],
  [`${rec}location-c41c7b8f-cb09-415a-b8ea-ad4b82d792b9/gallery/smallGallery1.jpg`, "The courts sit side by side with a view of the hills beyond the fence."],
  [`${rec}location-c41c7b8f-cb09-415a-b8ea-ad4b82d792b9/gallery/smallGallery2.jpg`, "Blue courts with white lines are bordered by houses and chain-link fencing."],
  // Buena Vista
  [`${rec}location-3f842b1e-13f9-447d-ab12-62b62d954d3e/gallery/mainGallery.jpg`, "Tall trees cast shadows across the court. Fences run down both sides."],
  [`${rec}location-3f842b1e-13f9-447d-ab12-62b62d954d3e/gallery/smallGallery1.jpg`, "A freestanding net runs across the blue court, with yellow markers along the lines."],
  [`${rec}location-3f842b1e-13f9-447d-ab12-62b62d954d3e/gallery/smallGallery2.jpg?1711640554007`, "A path through the trees runs toward the court fence."],
  // Crocker Amazon
  [`${rec}location-779905bd-4c2b-45b3-abd0-48140998bca1/gallery/mainGallery.jpeg?1712869361254`, "Tall light poles stand along the courts. A tree shades part of the playing area."],
  [`${rec}location-779905bd-4c2b-45b3-abd0-48140998bca1/gallery/smallGallery1.jpeg?1712869365399`, "Green courts sit beside a stand of trees, with nets and tall light poles."],
  [`${rec}location-779905bd-4c2b-45b3-abd0-48140998bca1/gallery/smallGallery2.png?1713555719648`, "Tree shadows cross green courts, with tall light poles and fencing behind."],
  // Dolores
  [`${rec}location-95745483-6b38-4e99-8ba2-a3e23cda8587/gallery/mainGallery.jpg`, "Rows of blue courts share a green surround, with light poles between them."],
  [`${rec}location-95745483-6b38-4e99-8ba2-a3e23cda8587/gallery/smallGallery1.jpg`, "Blue and green courts sit beside city buildings, with tall light poles."],
  [`${rec}location-95745483-6b38-4e99-8ba2-a3e23cda8587/gallery/smallGallery2.jpg?1711640891431`, "A close-up shows the net’s white top band and the mesh below it."],
  // DuPont
  [`${rec}location-d3fc78ce-0617-40dc-b7f7-d41ba95f09ef/gallery/mainGallery.jpg`, "Blue courts with green borders sit among low buildings and tall trees."],
  [`${rec}location-d3fc78ce-0617-40dc-b7f7-d41ba95f09ef/gallery/smallGallery1.jpg`, "Tall light poles rise between adjacent blue courts."],
  [`${rec}location-d3fc78ce-0617-40dc-b7f7-d41ba95f09ef/gallery/smallGallery2.jpg?1712198374400`, "A small building with green shutters stands beyond the nets."],
  // Fulton
  [`${rec}location-070037ab-f407-486a-9f88-989905be1039/gallery/mainGallery.jpg`, "A playground with red slides sits just beyond the fence."],
  [`${rec}location-070037ab-f407-486a-9f88-989905be1039/gallery/smallGallery1.jpeg?1712869489066`, "A blue court faces a white building, with red playground equipment at the side."],
  [`${rec}location-070037ab-f407-486a-9f88-989905be1039/gallery/smallGallery2.png?1713756654002`, "Blue court with green border sits beside a playground and mature trees."],
  // Glen Canyon
  [`${rec}location-16fdf80f-4e50-452a-843f-63d159c798e2/gallery/mainGallery.jpg`, "Light fixtures stand along the fence, with trees on the slope behind it."],
  [`${rec}location-16fdf80f-4e50-452a-843f-63d159c798e2/gallery/smallGallery1.jpg`, "Two benches sit along the wall beside the court."],
  [`${rec}location-16fdf80f-4e50-452a-843f-63d159c798e2/gallery/smallGallery2.jpg?1712197861153`, "A blue court is framed by planted beds, chain-link fencing, and wooded slopes."],
  // Hamilton
  [`${rec}location-8c3b9b04-a149-4080-b648-e3ff8365bbee/gallery/mainGallery.jpeg?1712869664421`, "A pale blue court sits beside a large plain building and leafy trees."],
  [`${rec}location-8c3b9b04-a149-4080-b648-e3ff8365bbee/gallery/smallGallery1.jpeg?1712869669447`, "Tall light poles rise above adjacent courts with a green surround."],
  [`${rec}location-8c3b9b04-a149-4080-b648-e3ff8365bbee/gallery/smallGallery2.png?1713757865041`, "A strip of green separates the courts, with a light pole between them."],
  // Helen Wills
  [`${rec}location-3552b6f7-e7bd-4334-9e4a-731b015447e0/gallery/mainGallery.jpg`, "A tall wall runs down one side of the court, behind the fence."],
  [`${rec}location-3552b6f7-e7bd-4334-9e4a-731b015447e0/gallery/smallGallery1.jpeg?1712940053187`, "The far end faces residential buildings, with a light pole beside the court."],
  [`${rec}location-3552b6f7-e7bd-4334-9e4a-731b015447e0/gallery/smallGallery2.jpeg?1713755883098`, "A close net and scattered yellow balls fill the foreground of a green court."],
  // Jackson
  [`${rec}location-360736ab-a655-478d-aab5-4e54fea0c140/gallery/mainGallery.jpeg?1712940666150`, "A light pole stands beside the court, with a large tree beyond the net."],
  [`${rec}location-360736ab-a655-478d-aab5-4e54fea0c140/gallery/smallGallery1.jpeg?1712940671688`, "A low view shows the side fence and lights against the sun."],
  [`${rec}location-360736ab-a655-478d-aab5-4e54fea0c140/gallery/smallGallery2.png?1713756434013`, "Thin blue lines cross the white court markings and continue beyond the baseline."],
  // Joe DiMaggio
  [`${rec}location-8f8e510f-e0d8-4364-8531-a9a0d0d6b2b8/gallery/mainGallery.jpeg?1712869871054`, "Dark screens hang on the back fence, with light poles between courts."],
  [`${rec}location-8f8e510f-e0d8-4364-8531-a9a0d0d6b2b8/gallery/smallGallery1.jpeg?1712869875420`, "The nets line up across adjacent courts. Screens cover the far fence."],
  [`${rec}location-8f8e510f-e0d8-4364-8531-a9a0d0d6b2b8/gallery/smallGallery2.jpeg?1713756133620`, "An overhead view shows side-by-side courts with a palm tree beside the fence."],
  // J.P. Murphy
  [`${rec}location-7a8ef25a-dc20-4046-8aab-7212a9a41d20/gallery/mainGallery.jpeg?1712940508042`, "A green court is bordered by a dark fence and tall spreading trees."],
  [`${rec}location-7a8ef25a-dc20-4046-8aab-7212a9a41d20/gallery/smallGallery1.jpeg?1712940513822`, "A green court with white lines is surrounded by tall evergreen trees."],
  [`${rec}location-7a8ef25a-dc20-4046-8aab-7212a9a41d20/gallery/smallGallery2.png?1713757610219`, "The courts share a fenced area surrounded by trees."],
  // Lafayette
  [`${rec}location-c4fc2b3e-d1bc-47d9-b920-76d00d32b20b/gallery/mainGallery.jpeg?1712870060124`, "A fenced court is viewed from a grassy slope, with trees and buildings beyond."],
  [`${rec}location-c4fc2b3e-d1bc-47d9-b920-76d00d32b20b/gallery/smallGallery1.jpeg?1712870082733`, "Benches sit against the dark screen along the side fence."],
  [`${rec}location-c4fc2b3e-d1bc-47d9-b920-76d00d32b20b/gallery/smallGallery2.jpg?1712169662159`, "A shaded blue court sits beneath broad trees beside a multi-story building."],
  // McLaren
  [`${rec}location-9d05fa5b-38fc-49b7-88c5-74825703d936/gallery/mainGallery.jpg`, "Dense trees stand just outside the chain-link fence along one side."],
  [`${rec}location-9d05fa5b-38fc-49b7-88c5-74825703d936/gallery/smallGallery1.jpg`, "Fallen leaves are scattered across the court and the green surround."],
  [`${rec}location-9d05fa5b-38fc-49b7-88c5-74825703d936/gallery/smallGallery2.jpg?1712198982984`, "A fenced court sits beyond a grassy area, with dense trees surrounding the perimeter."],
  // Minnie & Lovie Ward
  [`${rec}location-bb6254d3-0ef0-475d-8de9-ac7d6b0323f4/gallery/mainGallery.jpeg?1712872563962`, "A close-up along the net shows a light pole and trees beyond the fence."],
  [`${rec}location-bb6254d3-0ef0-475d-8de9-ac7d6b0323f4/gallery/smallGallery1.jpeg?1712872568393`, "Blue courts have green outer areas, white lines, perimeter fencing, and tall light poles."],
  [`${rec}location-bb6254d3-0ef0-475d-8de9-ac7d6b0323f4/gallery/smallGallery2.png?1713756774769`, "A blue court with white lines has green surrounding pavement, fencing, and nearby buildings."],
  // Miraloma
  [`${rec}location-5a52a5e8-2e9f-4976-8a5c-0bc53d51afe9/gallery/mainGallery.jpeg?1712940785185`, "A tall solid wall borders one side, with chain-link fencing and trees beyond the court."],
  [`${rec}location-5a52a5e8-2e9f-4976-8a5c-0bc53d51afe9/gallery/smallGallery1.jpeg?1712940790908`, "A blue court with white lines is bordered by a tall wall and chain-link fencing."],
  [`${rec}location-5a52a5e8-2e9f-4976-8a5c-0bc53d51afe9/gallery/smallGallery2.png?1713757481098`, "A white strap holds down the center of the net."],
  // Moscone
  [`${rec}location-fb0d16b1-5f9f-465f-8ebf-fccf5d400c47/gallery/mainGallery.jpg`, "White court lines cross a blue surface, with buildings visible behind the far fence."],
  [`${rec}location-fb0d16b1-5f9f-465f-8ebf-fccf5d400c47/gallery/smallGallery1.jpg?1711508188276`, "Several blue courts sit within a fenced area beside a broad green field."],
  [`${rec}location-fb0d16b1-5f9f-465f-8ebf-fccf5d400c47/gallery/smallGallery2.jpg`, "A wide green strip separates the blue courts, with light poles beyond."],
  // Mountain Lake
  [`${rec}location-af2cd971-0c10-479d-a12e-ca63d55f71be/gallery/mainGallery.jpg`, "Blue courts with green surrounds sit beside trees and a wooded hillside."],
  [`${rec}location-af2cd971-0c10-479d-a12e-ca63d55f71be/gallery/smallGallery1.jpg`, "A chain-link gate and posted signs stand beside the blue court."],
  [`${rec}location-af2cd971-0c10-479d-a12e-ca63d55f71be/gallery/smallGallery2.jpg?1712199452874`, "An elevated view shows fenced courts surrounded by trees and lawns."],
  // Parkside Square
  [`${rec}location-5a0b8fa6-11db-433e-9314-bafb956d8622/gallery/mainGallery.jpg`, "Blue lines cross the white court markings and extend onto the red surround."],
  [`${rec}location-5a0b8fa6-11db-433e-9314-bafb956d8622/gallery/smallGallery1.jpg?1711512343455`, "A dark perimeter fence encloses courts beside a grassy park and large trees."],
  [`${rec}location-5a0b8fa6-11db-433e-9314-bafb956d8622/gallery/smallGallery2.jpg?1712199834466`, "A dark fence surrounds the courts, with trees and a small roofed structure nearby."],
  // Potrero Hill
  [`${rec}location-032e605f-6065-4794-9675-b1bbebe18159/gallery/mainGallery.jpeg?1712942553264`, "Shadows from tall trees fall across the court on both sides of the net."],
  [`${rec}location-032e605f-6065-4794-9675-b1bbebe18159/gallery/smallGallery1.jpeg?1712942591216`, "Trees cast shadows across the court, with a light pole near the fence."],
  [`${rec}location-032e605f-6065-4794-9675-b1bbebe18159/gallery/smallGallery2.png?1713757282125`, "Court lines cross a shaded surface, with trees and fencing along the far side."],
  // Presidio Wall
  [`${rec}location-c2f20478-83d8-48c9-af3d-065d7ba22d60/gallery/mainGallery.jpg`, "Yellow lines overlap the white court markings and extend into the space between courts."],
  [`${rec}location-c2f20478-83d8-48c9-af3d-065d7ba22d60/gallery/smallGallery1.jpg`, "Freestanding nets sit across the yellow markings in front of a taller net."],
  [`${rec}location-c2f20478-83d8-48c9-af3d-065d7ba22d60/gallery/smallGallery2.jpg?1712090334890`, "A green windscreen covers the far fence behind a blue court."],
  // Richmond
  [`${rec}location-95f7e887-5096-463b-834a-09d67889557e/gallery/mainGallery.jpeg?1712940940989`, "Faint blue markings cross the white baseline. A bench runs along the side fence."],
  [`${rec}location-95f7e887-5096-463b-834a-09d67889557e/gallery/smallGallery1.jpeg?1712940946535`, "The blue court has a wide green surround and a tall building beyond the fence."],
  [`${rec}location-95f7e887-5096-463b-834a-09d67889557e/gallery/smallGallery2.png?1713758072167`, "The court sits beside a dark building, with a net across the blue surface."],
  // Rossi
  [`${rec}location-ad9e28e1-2d02-4fb5-b31d-b75f63841814/gallery/mainGallery.jpg`, "Extra blue lines extend beyond the white baseline into the green surround."],
  [`${rec}location-ad9e28e1-2d02-4fb5-b31d-b75f63841814/gallery/smallGallery1.jpg?1712031319298`, "A close-up shows the net, with a grass field beyond the fence."],
  [`${rec}location-ad9e28e1-2d02-4fb5-b31d-b75f63841814/gallery/smallGallery2.jpg?1712031753988`, "The sign reads “Rossi Swimming Pool Playground.” No court is shown."],
  // Stern Grove
  [`${rec}location-1a5a0d4b-ef5d-44ab-a8ab-a13f39dcdc7d/gallery/mainGallery.png?1726161499008`, "Light blue markings run across the gap between the two blue courts."],
  [`${rec}location-1a5a0d4b-ef5d-44ab-a8ab-a13f39dcdc7d/gallery/smallGallery1.png?1726161505492`, "A blue court with bright cyan and white lines faces a tree-lined fence."],
  [`${rec}location-1a5a0d4b-ef5d-44ab-a8ab-a13f39dcdc7d/gallery/smallGallery2.png?1726161511075`, "Blue courts with white lines sit side by side, with trees behind the fencing."],
  // St. Mary's
  [`${rec}location-25eafd72-ca31-4df7-8850-79c05edf3796/gallery/mainGallery.jpeg?1712872662995`, "Two blue courts flank a green center strip, with trees and buildings beyond."],
  [`${rec}location-25eafd72-ca31-4df7-8850-79c05edf3796/gallery/smallGallery1.jpeg?1712872667082`, "Tennis balls are scattered across the blue court and green surround."],
  [`${rec}location-25eafd72-ca31-4df7-8850-79c05edf3796/gallery/smallGallery2.png?1713757000078`, "Tall trees stand on the slope beside the court, with a light pole beyond the net."],
  // Sunset
  [`${rec}location-fe61cfdb-abf7-4f52-8ce4-45feb58f10b7/gallery/mainGallery.jpg`, "The nets line up across adjacent courts, with houses beyond the fence."],
  [`${rec}location-fe61cfdb-abf7-4f52-8ce4-45feb58f10b7/gallery/smallGallery1.jpg`, "Blue courts stand in front of a large building with a curved roof and arched windows."],
  [`${rec}location-fe61cfdb-abf7-4f52-8ce4-45feb58f10b7/gallery/smallGallery2.jpg?1712200261156`, "The entrance says Sunset Recreation Center. No court is shown."],
  // Upper Noe
  [`${rec}location-2a18ef67-333c-4d9c-a86c-e0709f07f5c3/gallery/mainGallery.jpg`, "A hedge borders one side of the court. Light poles stand beyond the net."],
  [`${rec}location-2a18ef67-333c-4d9c-a86c-e0709f07f5c3/gallery/smallGallery1.jpg`, "A close-up shows the net post, with a tall hedge along the fence."],
  [`${rec}location-2a18ef67-333c-4d9c-a86c-e0709f07f5c3/gallery/smallGallery2.jpg?1712200371599`, "A tree overhangs the gate in the chain-link fence."],
  // Cooper Park
  [`${rec}location-748f4e0b-dda6-4c67-9e4f-776cb298fdfb/detail.png?1727291153657`, "A dark screen covers the back fence. Benches line the right side."],
  [`${rec}location-748f4e0b-dda6-4c67-9e4f-776cb298fdfb/gallery/smallGallery1.png?1727321252797`, "A bench sits beside the side fence, with a grassy field beyond it."],
  [`${rec}location-748f4e0b-dda6-4c67-9e4f-776cb298fdfb/gallery/smallGallery2.png?1727321257144`, "A blue court with white lines has a broad green surround and trees beyond."],
  // Rengstorff Park
  [`${rec}location-da9a948c-bb55-47ea-94a9-e454a2b7b71b/detail.png?1727321670314`, "Pale blue markings overlap the white lines. A dark screen covers the back fence."],
  [`${rec}location-da9a948c-bb55-47ea-94a9-e454a2b7b71b/gallery/smallGallery1.png?1727321689579`, "Extra blue lines cross the baseline. Smaller nets and a bench sit along the fence."],
  [`${rec}location-da9a948c-bb55-47ea-94a9-e454a2b7b71b/gallery/smallGallery2.png?1727321686106`, "A blue wall spans the far end of two side-by-side courts."],
  // Stevenson Park
  [`${rec}location-44b795ad-50e3-4012-acdd-3e10939e812d/detail.png?1727320784471`, "Red surrounds the green playing surface, with fencing and trees beyond."],
  [`${rec}location-44b795ad-50e3-4012-acdd-3e10939e812d/gallery/smallGallery1.png?1727320882765`, "A bench and a bin sit beside the fence near the net."],
  [`${rec}location-44b795ad-50e3-4012-acdd-3e10939e812d/gallery/smallGallery2.png?1727320940341`, "A broad red strip separates two green courts, with nets and fencing."],
  // Sylvan Park
  [`${rec}location-e68dcacd-9f08-40ac-8a02-63b419610b76/detail.png?1727320568154`, "A dark screen runs along the back of the side-by-side courts."],
  [`${rec}location-e68dcacd-9f08-40ac-8a02-63b419610b76/gallery/smallGallery1.png?1727320585013`, "A bench sits along the side fence, with trees beyond the far end."],
  [`${rec}location-e68dcacd-9f08-40ac-8a02-63b419610b76/gallery/smallGallery2.png?1727320588547`, "A wide green strip separates adjacent nets, with a dark screen behind them."],
  // Whisman Park
  [`${rec}location-c37c5109-4f96-499f-b5d5-28de8adf20de/detail.png?1727320331254`, "A green central lane runs between blue courts, with tall trees beyond."],
  [`${rec}location-c37c5109-4f96-499f-b5d5-28de8adf20de/gallery/smallGallery1.png?1727320378936`, "White lines mark the gray-blue court, bordered by green and fencing."],
  [`${rec}location-c37c5109-4f96-499f-b5d5-28de8adf20de/gallery/smallGallery2.png?1727320357087`, "A bench sits beside the fence, with a lawn beyond it."],
  // berlin-padelhaus
  [`${padel}0220b0b5-c27a-4433-9c91-1798aaec5250/1796663408687/width=1300`, "Rows of blue courts sit under ceiling lights, with orange seats along the sides."],
  // berlin-ostkreuz
  [`${padel}6adc7add-0547-4f48-830e-153f9aa5948d/1705608603584/width=1300`, "An arched canopy covers the blue court, with a walkway outside the side panels."],
  // berlin-padel-mitte
  [`${padel}528af083-c941-480e-9d80-b79c82e5bd3f/1752483187061/width=1300`, "The aerial view shows four blue courts in separate enclosures with light poles around them."],
  // berlin-beachmitte
  [`${padel}aa7e1831-a90d-4a4f-b6ae-f6d334179907/1696008784723/width=1300`, "Tall dark frames surround the courts, with trees and a path beside them."],
  // berlin-fuechse
  [`${padel}d3edd4f5-1930-4d19-aba8-44d62f8f9da8/1714391014653/width=1300`, "A Füchse Berlin logo overlays a blue court with tall mesh above the side panels."],
  // berlin-padel-arena
  [`${padel}31bb4900-5ad3-424a-a7fe-ed49ed2bf8e8/1783268273365/width=1300`, "An aerial view shows rows of blue courts with pale walkways between them."],
  // berlin-kickerworld
  [`${padel}16825678-053a-400d-b626-4c386d58706b/1748252003173/width=1300`, "The KICKERWorld graphic shows a blue court, a net and dark frames around the enclosure."],
  // berlin-birgit
  [`${padel}d4506944-7eb2-40bd-b9ea-9ad4a769db04/1772287101858/width=1300`, "The aerial view shows blue courts near the river, beside a green playing field."],
  // berlin-padel-lankwitz
  [`${padel}f6f12032-198e-4657-ab45-8aeb0b8a24b5/1688117294054/width=1300`, "Tall mesh rises above the clear panels, with angled light poles along the sides."],
  // berlin-nixe
  [`${padel}934f491a-a565-44cc-96cb-c4d5352dca95/1782284319663/width=1300`, "A racket and boats fill the frame. No court is shown."],
  // berlin-mitte-charlotte
  [`${padel}8b818dae-aacb-4ea3-aa7b-0e77b1149c85/1757785211605/width=1300`, "Dark indoor courts sit beneath exposed roof beams, with a large Mitte graphic."],
  // berlin-padel-factory
  [`${padel}ab298454-60d0-499d-8491-692db482421a/1785661612457/width=1300`, "The Padel Factory graphic shows a dim view of the court enclosures behind the lettering."],
  // berlin-padelbros
  [`${padel}4a3497a5-f9bd-43eb-9aaa-a972a856b3d2/1766617521421/width=1300`, "The PadelBros graphic shows red courts with dark frames separating the enclosures."],
  // berlin-padel-neukoelln
  [`${padel}632ca5b0-93bc-4718-a3e9-288bc2fe507d/1718360936648/width=1300`, "A close-up shows the net and a ball on a blue surface, not the full court."],
  // berlin-padel-tree
  [`${padel}3c2575f2-ae8c-4116-930b-842eea12b75c/1783327554735/width=1300`, "The club graphic shows a court surrounded by trees, not a clear view of the venue."],
  // berlin-pdlx
  [`${padel}78b39d52-9275-4eeb-8466-1d66f7e1aa7b/1790676895332/width=1300`, "The PDLX logo fills the image. No court is shown."],
  // berlin-tio-tio
  [`${padel}041a4a3c-8895-465d-91d1-c22f75049770/1721824479087/width=1300`, "Outdoor green courts have tall mesh fencing and overhead lights."],
  // berlin-pbc
  [`${padel}9fea856e-7d1a-4cae-9831-79015318967b/1776110190645/width=1300`, "The aerial view shows the building exterior, not the indoor courts."],
]);

export function venuePhotoNote(url: string | undefined) {
  return url ? notes.get(url) : undefined;
}
