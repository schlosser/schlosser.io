---
hero_style: normal
cta: Check it out
link: https://github.com/minimill/project-template
title: Minimill Project Template
featured_image: projects/gulp.jpeg
date: 2015-11-01
description: When Jeff Hilnbrand and I started Minimill, we thought that one of our biggest comptetitive advantages over other design agencies could be our design and development speed. We work very well together and communicate well. But we also needed first-class tools to design and develop rapid iterations together.
format: html
---

<p>When <a href="http://jhil.co">Jeff Hilnbrand</a> and I started <a href="https://minimill.co">Minimill</a>, we thought that one of our biggest comptetitive advantages over other design agencies could be our design and development speed.  We work very well together and communicate well.  But we also needed first-class tools to design and develop rapid iterations together.</p>

<p>When it comes to software engineering, fast usually means sloppy. But not always. In an effort to automate all of the best practices that I like to employ in websites, I built the <a href="https://github.com/minimill/project-template">Minimill Project Template</a>, a static site generator powered by <a href="http://gulpjs.com">Gulp</a>.</p>

<p>The installation is just three commands, and then the project template will:</p>

<ul>
    <li>Use <a href="http://handlebarsjs.com/">Handlebars.js</a> to keep our HTML organized into templates and partials.</li>
    <li>Use <a href="http://sass-lang.com/">SCSS</a> to keep our CSS organized into logical components.</li>
    <li>Use <a href="https://css-tricks.com/autoprefixer/">Autoprefixer</a> to automatically insert browser prefixes where necessary to handle cross browser compatibility.</li>
    <li>Use <a href="http://www.browsersync.io/">Browsersync</a> to automatically launch a development version of our website, reload the page whenever we change the HTML, and inject changes to CSS, JavaScript, and images with needing to reload.</li>
    <li>Use <a href="https://github.com/kangax/html-minifier">HTML Minifier</a>, <a href="http://cssnano.co/">CSSNano</a>, <a href="https://github.com/mishoo/UglifyJS">UglifyJS</a>, and <a href="https://github.com/imagemin/imagemin">ImageMin</a> to compress and optimize our HTML, CSS, JavaScript, and images, respectively.</li>
    <li>Use <a href="https://github.com/brigade/scss-lint">SCSS-Lint</a>, <a href="http://jshint.com/">JSHint</a>, and <a href="http://jscs.info/">JSCS</a> to perform <a href="https://en.wikipedia.org/wiki/Lint_%28software%29">linting</a> and style checking on our SCSS and JavaScript files.</li>
</ul>

<p>All with the command:</p>

<figure class="highlight"><pre><code class="language-bash" data-lang="bash">gulp serve</code></pre></figure>

<p>The result is that it's really easy to get started on a new project. Just clone the repo, make a few modifications, and I can jump right into implementing pages.</p>
