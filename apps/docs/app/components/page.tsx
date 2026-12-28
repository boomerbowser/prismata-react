/* The components index (design/docs-site, the Components boards): one tile per
 * category, each with a running part of its own, and a field that finds any
 * component by name. */
import type { Metadata } from 'next';
import NextLink from 'next/link';
import { componentCategories, counts } from '../../lib/site';
import { Specimen } from './Specimen';
import { Find } from '../_site/Find';

export const metadata: Metadata = { title: 'Components', description: `${counts.components} React components, by category.` };

/* The two largest categories take two columns, so thirteen tiles fill five rows. */
const LARGEST = new Set([...componentCategories].sort((a, b) => b.parts - a.parts).slice(0, 2).map((c) => c.id));
const NUMBERS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'];

export default function ComponentsIndex() {
  return (
    <Find
      title="Components" one="component" section="components"
      groups={componentCategories.map((c) => c.id)}
      lead={`${counts.components} components in ${NUMBERS[counts.categories] ?? counts.categories} groups. Open a group, or type a name.`}
    >
      <ul className="tiles">
        {componentCategories.map((c) => (
          <li key={c.id} className={`tile pr-frost${LARGEST.has(c.id) ? ' tile-wide' : ''}`}>
            {/* A picture of the parts, running: it takes the theme, and it can't be reached or read twice. */}
            <div className="tile-ground pr-plastic" aria-hidden="true" inert><Specimen category={c.id} /></div>
            <h2><NextLink href={`/components/${c.id}`} className="tile-link">{c.name}</NextLink></h2>
            <span className="tile-count">{c.parts}<span className="visually-hidden"> components</span></span>
            <p>{c.line}</p>
          </li>
        ))}
      </ul>
    </Find>
  );
}
