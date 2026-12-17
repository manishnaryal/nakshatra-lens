/* Optional practices associated with the nine grahas, not a prescription that a
 * planet needs to be strengthened or that an outcome will change.
 * Source: P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach,
 * section 34.3, printed page 453 / PDF page 465. This is modern Jyotish guidance,
 * not a quotation from an ancient Vedic text or a Lal Kitab rule.
 * https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf#page=465
 * Hymn references: Vyasa-attributed Navagraha Stotra, verses 1–9:
 * https://sanskritdocuments.org/doc_z_misc_navagraha/navanew.html
 * The hymn text and modern translation are linked, not reproduced.
 */
const TRADITIONAL_PRACTICE_SOURCE_LABEL='Rao §34.3 · Good Deeds, p.453';
const TRADITIONAL_PRACTICE_SOURCE_URL='https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf#page=465';
const TRADITIONAL_PRACTICE_HYMN_URL='https://sanskritdocuments.org/doc_z_misc_navagraha/navanew.html';
const TRADITIONAL_PRACTICE_ENTRIES=Object.freeze({
  0:Object.freeze({practice:'Volunteer with temple activities.',hymnVerse:1}),
  1:Object.freeze({practice:'Support a music institute.',hymnVerse:2}),
  2:Object.freeze({practice:'Support an organization devoted to scholarship.',hymnVerse:4}),
  3:Object.freeze({practice:'Read poetry or help a poet.',hymnVerse:6}),
  4:Object.freeze({practice:'Help a school maintain its sports facilities.',hymnVerse:3}),
  5:Object.freeze({practice:'Honor or support a learned priest.',hymnVerse:5}),
  6:Object.freeze({practice:'Offer assistance to people earning their living through manual work.',hymnVerse:7}),
  10:Object.freeze({practice:'Contribute to a research organization.',hymnVerse:8}),
  11:Object.freeze({practice:'Set aside time for meditation.',hymnVerse:9})
});

function getTraditionalPractices(bodyIndices) {
  if(!Array.isArray(bodyIndices))return [];
  const seen=new Set(),items=[];
  for(const bodyIndex of bodyIndices){
    if(!Number.isInteger(bodyIndex)||seen.has(bodyIndex)||!Object.hasOwn(TRADITIONAL_PRACTICE_ENTRIES,bodyIndex))continue;
    seen.add(bodyIndex);
    const entry=TRADITIONAL_PRACTICE_ENTRIES[bodyIndex];
    items.push({bodyIndex,practice:entry.practice,sourceLabel:TRADITIONAL_PRACTICE_SOURCE_LABEL,sourceUrl:TRADITIONAL_PRACTICE_SOURCE_URL,hymnVerse:entry.hymnVerse,hymnUrl:TRADITIONAL_PRACTICE_HYMN_URL});
  }
  return items;
}
module.exports={getTraditionalPractices};
