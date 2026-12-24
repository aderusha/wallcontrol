# Tool listing review

The [product map](../products.js) holds the verified Amazon.com links, ASINs and exact STL filenames. The first review identified **43 listings for 55 files** in the 558-part library. A product match identifies a tool or set. It does not establish fit across manufacturing revisions.

## Shared listings and variants

* The 3×3 DCF923 cradle links to the DCF923B bare tool. The 5-inch flathead DCG413 file links to the DCG413FB flathead variant.
* The DCV501HB listing covers the vacuum cradle and the 32 mm accessory mounts. Three older files omit DCV501 from the name. Their STL geometry matches the three named accessory files byte for byte after the header.
* The M12 installation drill, lock and two-head holder use the 2505-22 kit linked from the original project. A verified Milwaukee 2505-20 bare tool was unavailable in the results. The kit is labeled in the description.
* The Estwing E15SM is the hammer the original guide names for the 33 mm catch. Other hammer sizes are separate.
* Knipex 86 05 wrench sizes and both Wera 3368 square drivers have individual links. The Wiha, Wera T-handle, 395 HO/7, 160i/6, Big Pack 900, Titan and Mayhew sets are each shared across their matching holders. The 917/918 and 932 racks each hold a subset of the Big Pack.
* The Kompakt 27 RA 2 and 8009 Zyklop Pocket Imperial Set 1 labels identify the specific listings. The source filenames omit bit selection. Check the handle if using another version.

## Still unlinked

| Model or series | Why it was left out |
| --- | --- |
| Compaq 161946-001 | No exact screwdriver listing verified. |
| INBUS Flow 73424 | No exact US listing verified. |
| SATA ST09350 | No matching 19-in-1 listing verified. |
| Tone RD10S | RDR10S is a different designation. |
| Vessel TD-6800 | Results included TD-6816MG, a different designation. |
| AECCN FO-6009X | Could not verify the ratcheting stubby by model. |
| Dremel GO-01 | No original GO-01 verified among the results. |
| DeWalt DCB095 | The legacy project link now leads to a screwdriver. No standalone original charger verified. |
| Porter-Cable PCXMVC | Could not verify an original charger among the replacements. |
| AC Infinity Controller 69 | PRO and AI models do not establish a match for the base model. |
| RD6006P | Results included the PW version. No exact P version verified. |
| OWON HDS200 | A family with several model numbers. No single instrument is identified. |

Generic mounts and families such as M12 batteries, LiitoKala chargers, the Halder SECURAL size variants and unnamed nailers need a specific tool designation or other evidence before assigning a listing.

## Adding a listing

Check the model, variant, brand and selected size on the Amazon.com product page. Start with the product URL ending at the ASIN and use SiteStripe’s short affiliate link. Add a single record in `products.js` with its exact filenames. Run `node tools/check.mjs` and `python -B tools/check-site.py` to catch stale filenames, duplicate listings, broken search or missing disclosure. The checks do not visit affiliate links.
