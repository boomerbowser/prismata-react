'use client';
/* Demo: Prose around authored content. */
import { Prose } from '@prismata/react';

export default function Article() {
  return (
    <Prose>
      <h2>Release notes</h2>
      <p>This release adds <strong>five guides</strong> and a page for every component. Read the <a href="#guides">guides</a> first.</p>
      <ul>
        <li>Generated props tables</li>
        <li>Demos that run the code they show</li>
      </ul>
      <p>We <del>removed</del> <ins>replaced</ins> the old sidebar, and <mark>fixed a label</mark> on the native select.</p>
    </Prose>
  );
}
