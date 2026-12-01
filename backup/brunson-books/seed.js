const BIZ={name:'BrunsonWorks LLC',a1:'1001 Bannock St. Unit 1002',a2:'Denver, CO 80204',phone:'720.935.5684',web:'www.workwithbrunson.com',rep:'Christopher Brunson',email:'christopher@brunsonworksconsulting.com'};
const svgSig=d=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 100"><path d="${d}" fill="none" stroke="#15150f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
const UP=id=>`https://images.unsplash.com/photo-${id}?w=1000&h=750&q=70&auto=format&fit=crop`;
const TERMS=`We agree to provide all necessary labor, materials, and supplies required to carry out the services specified in this contract, in accordance with the terms and conditions outlined herein. Upon completion of the services, our team will ensure that all materials, supplies, and debris are removed from the premises.
# 1. Scope of Work/Project Description
Please carefully review the job description and note that we are only obligated to perform the tasks specified in the estimate.
# 2. Paint/Materials
The estimate includes all costs associated with paint and materials.
To ensure that we have ample time to prepare and execute your project to the highest standards, we kindly request that you select your desired colors at least one week prior to the project start date. This will allow us to order the necessary materials and make any necessary preparations in a timely manner. Additionally, please note that any changes to the selected colors after work has commenced may result in additional charges. As part of our commitment to quality, all surfaces will be given two (2) coats of paint by default unless otherwise specified in the estimate.
Please Note: Some accent colors may require more than two coats to achieve the desired appearance. If such colors are chosen, the customer will be informed of any additional costs before work begins in that area.
# 3. Unforeseen Conditions
While we always strive to complete every project according to plan, sometimes unexpected issues arise. If any unforeseen repairs are necessary, we will promptly notify you and prepare an additional work order for your approval.
# 4. Customer Responsibility
- The job site must be free of debris and clean prior to our arrival.
- The work area must be clear of other trades.
- The customer must be available for an initial walkthrough with the crew lead on or before the start day of the project.
- The customer must be available for a final walkthrough with the crew lead on the last day of the project.
# 5. Work Standards
Our company adheres to industry-standard work protocol and craftsmanship. Our painters will remain on-site until the project is fully completed.
# 6. Warranty
We stand behind the quality of our work and the materials we use. That's why we offer a warranty on labor and materials for 5 years following completion of the project. It's important to note that this warranty does not extend to incidental damage caused by accident or abuse, normal wear and tear, temperature changes (such as hail, wind, snow, or moisture), or cracks caused by expansion. Nonetheless, we are committed to ensuring that you are satisfied with the work we provide and will always do our best to address any issues that may arise.
# 7. Cancellation
The customer may cancel the project within three days of accepting the estimate by emailing us.
# 8. Acceptance
Please signify your acceptance of this estimate by clicking on the "Accept" button and signing virtually.
# 9. Payment
No deposit is required for projects less than $15,000.
Payment is immediately due upon project completion and after the final walkthrough has been completed.`;
const LIB=[
{h:'Daily Setup and Cleanup',body:`Our team will tidy up all areas outside the home daily, ensuring everything is free from job-related debris. We'll also organize all painting materials at the end of each day.`},
{h:'Materials',body:`# Sherwin Williams Exterior - Emerald Paint (Flat Sheen on Brick Siding) (Satin on Trim, Doors, and Wood siding)
- Formulated with Advanced Resin Technology for outstanding adhesion, hide and color retention.
- Outstanding coverage and durability. Provides a dirt-resistant and mildew-resistant coating.
- Withstands the elements and resists frost, peeling, blistering, fading and cracking.
- Low temperature application down to 35°F.
- Available in flat, low-lustre, satin, gloss and high-gloss sheens.
- High-gloss is ideal for reducing sticking on doors, windows and trim.
# Sherwin Williams Caulking - SherMax Urethanized Elastomeric Sealant
- Use on doors, windows, crown molding, trim, siding
- Interior/exterior sealing jobs
- Excellent durability - lifetime warranty
- Water/weatherproof seal
- Crackproof seal
- Paintable
- Excellent flexibility & adhesion -- +/- 35% joint movement capability`},
{h:'Scope of Work/Specific Exclusions and Clarifications',body:`# Inclusions:
- Power Wash
- Scrape/Sand
- Caulk Previously Caulked Seams and Nail Heads
- All Siding
- Trim
- Soffits/Eaves
- Fascia
- Mask Gutters
- Mask Downspouts
- Front Door
- Front Patio Cover
- Rear Balcony/Deck Handrails
- Window Trim
- Door Frames
- Bid Based on Current Colors and Color Scheme (additional charges may apply for changes)
# Work Not Included:
This quote does not cover anything not specified above.
Additional Charges: Any unforeseen issues will need customer approval before proceeding.`},
{h:'Final Walkthrough',body:`Once the project is complete, the job lead will conduct a final walkthrough with you to ensure your satisfaction, address any final questions or concerns, and take care of touch-ups as needed.`},
{h:'Color Information',body:`Please confirm your color selections 72 hours prior to the start of your project. If a color change is needed after the start of your project, additional charges may apply if materials have already been purchased.`}];
function seed(S){const L=i=>({...LIB[i]});
  S.eseq=120;S.terms=TERMS;S.lib=LIB.map(x=>({...x}));
  S.mysig=svgSig('M14 70c20-34 40-58 50-44s-26 46-10 42 34-40 44-32-12 30 2 28 24-26 36-22-6 22 10 20 44-22 76-24 52 4 84-8');
  S.estimates=[
   {id:'q1',no:116,status:'declined',date:ago(34),sent:ago(34),why:'Going with stain we already have on hand.',client:{name:'Sable Ridge Apartments',contact:'Priya Nandakumar',email:'priya@sableridge.example',phone:'303.555.0177',a1:'9000 Sample Pkwy',a2:'Aurora, CO 80014'},job:{name:'Pool enclosure fence stain',a1:'9000 Sample Pkwy',a2:'Aurora, CO 80014'},items:[{t:'Pool enclosure fence, clean and stain',price:2150,subs:'Power wash\nSpot sand rough boards\nTwo coats semi-transparent stain'}],blocks:[L(0),L(3)],photos:[],terms:true},
   {id:'q2',no:117,status:'sent',date:ago(12),sent:ago(12),client:{name:'Alder Street Partners',contact:'Marcus Oyelaran',email:'marcus@alderstreet.example',phone:'303.555.0119',a1:'1450 Sample Ave',a2:'Denver, CO 80205'},job:{name:'Hallways and stairwells, buildings A and B',a1:'1450 Sample Ave',a2:'Denver, CO 80205'},items:[{t:'Hallway walls and ceilings, buildings A and B',price:7900,subs:'Patch and sand dings\nSpot prime repairs\nTwo coats on walls, one on ceilings'},{t:'Stairwells, handrails and unit doors',price:3650,subs:'Scuff sand handrails\nTwo coats enamel on rails and door frames'},{t:'Materials (masking paper, masking plastic, sundries)',price:850,subs:''}],blocks:[L(0),L(3),L(4)],photos:[],terms:true},
   {id:'q3',no:118,status:'accepted',date:ago(9),sent:ago(9),sig:{name:'Dana Whitcomb',date:ago(3),data:svgSig('M10 64c14-24 22-46 30-34s-8 40 6 34 18-30 30-26-6 26 8 22 20-30 30-18-8 22 10 18 30-26 44-18 14 16 40 10 50-18 96-12')},client:{name:'Larkspur Flats LLC',contact:'Dana Whitcomb',email:'dana@larkspurflats.example',phone:'303.555.0163',a1:'2200 Sample Blvd',a2:'Lakewood, CO 80226'},job:{name:'Unit turnover repaint, six units',a1:'2200 Sample Blvd',a2:'Lakewood, CO 80226'},items:[{t:'Two-bedroom unit repaint (4 units)',price:5960,subs:'Walls, ceilings, doors and trim\nPatch nail holes and small dings\nTwo coats, existing color'},{t:'One-bedroom unit repaint (2 units)',price:2180,subs:'Walls, ceilings, doors and trim\nTwo coats, existing color'},{t:'Drywall patching allowance',price:500,subs:'Billed only if used, with photos'}],blocks:[L(0),L(3)],photos:[{src:UP('1722650273431-9aefddd19151'),cap:'Unit 204 bedroom, before'}],terms:true},
   {id:'q4',no:119,status:'sent',date:ago(1),sent:ago(1),client:{name:'Morgan Ellery',email:'morgan@ellery.example',phone:'303.555.0142',a1:'742 Sample St',a2:'Denver, CO 80206'},job:{name:'Full exterior repaint',a1:'742 Sample St',a2:'Denver, CO 80206'},items:[{t:'Full Exterior Repaint Project - 742 Sample St',price:5031.55,subs:'Power Wash\nScrape/Sand\nCaulk & Primer\nBrick, Smooth Siding\nSoffits, Fascia\nFront Porch Patio/Cover\nBalcony/Deck Railing\nRear Porch Patio/Cover\nWindow Trim/Door Frames\nFront Door\nMaterials (masking paper, masking plastic, sundries)'}],blocks:[{h:'Project description',body:'Full exterior repaint project located at 742 Sample St. We will power wash all exterior surfaces to ensure a clean base for painting, scrape away loose or peeling paint, and re-caulk previously caulked seams as needed. We will also spot prime any bare wood or other surfaces that require it.'},L(0),L(1),L(2),L(3),L(4)],photos:[{src:UP('1781087837466-95ee7fa5e0c8'),cap:'Rear elevation, patio cover and deck railing'},{src:UP('1784932328904-858813ec31c4'),cap:'Siding and trim, north side'},{src:UP('1767022518702-5cbf807163ec'),cap:'Window trim, peeling at the sill'}],terms:true}];
  return S}
