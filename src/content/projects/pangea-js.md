---
hero_style: none
cta: View pangea.js on GitHub
link: https://github.com/minimill/pangea.js
title: pangea.js
featured_image: projects/pangea.png
date: 2017-08-11
description: "I was working on behalf of Minimill, building a site for Albert Wenger's latest book, World After Capital. It was a simple static site: a handful of HTML pages with some shared CSS. I had finished the basic implementation, but I felt something was missing. It needed motion. The design used a small set of components across each of the pages. A blue (and sometimes white) background, a striking yellow book cover, and a consistent navigation bar in the upper right."
format: html
---

<p>I was working on behalf of <a href="/teams/minimill">Minimill</a>, building a site for Albert Wenger's latest book, <a href="https://worldaftercapital.org/">World After Capital</a>. It was a simple static site: a handful of HTML pages with some shared CSS. I had finished the basic implementation, but I felt something was missing. It needed motion. The design used a small set of components across each of the pages. A blue (and sometimes white) background, a striking yellow book cover, and a consistent navigation bar in the upper right.</p>

</section>
<div class="image-set">
    <div class="large">


<figure class="progressive-image with-viewer"
        data-small="/img/res/400/projects/pangea-home.png"
        data-medium="/img/res/800/projects/pangea-home.png"
        data-large="/img/res/1600/projects/pangea-home.png"
        data-raw="/img/res/raw/projects/pangea-home.png"
        data-alt="Pangea home"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 64.10256410256412%"></div>
    <img class="thumbnail"
        alt="Pangea home"
        src="/img/res/20/projects/pangea-home.png"alt="">



</figure>




<figure class="progressive-image with-viewer"
        data-small="/img/res/400/projects/pangea-author.png"
        data-medium="/img/res/800/projects/pangea-author.png"
        data-large="/img/res/1600/projects/pangea-author.png"
        data-raw="/img/res/raw/projects/pangea-author.png"
        data-alt="Pangea author"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 64.10256410256412%"></div>
    <img class="thumbnail"
        alt="Pangea author"
        src="/img/res/20/projects/pangea-author.png"alt="">



</figure>


    </div>
    <div class="large">


<figure class="progressive-image with-viewer"
        data-small="/img/res/400/projects/pangea-talks.png"
        data-medium="/img/res/800/projects/pangea-talks.png"
        data-large="/img/res/1600/projects/pangea-talks.png"
        data-raw="/img/res/raw/projects/pangea-talks.png"
        data-alt="Pangea talks"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 64.10256410256412%"></div>
    <img class="thumbnail"
        alt="Pangea talks"
        src="/img/res/20/projects/pangea-talks.png"alt="">



</figure>




<figure class="progressive-image with-viewer"
        data-small="/img/res/400/projects/pangea-faq.png"
        data-medium="/img/res/800/projects/pangea-faq.png"
        data-large="/img/res/1600/projects/pangea-faq.png"
        data-raw="/img/res/raw/projects/pangea-faq.png"
        data-alt="Pangea faq"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 64.10256410256412%"></div>
    <img class="thumbnail"
        alt="Pangea faq"
        src="/img/res/20/projects/pangea-faq.png"alt="">



</figure>


    </div>
</div>
<h5>The home, author, talks, and FAQ pages of <a href="http://worldaftercapital.org">worldaftercapital.org</a>.</h5>
<section class="text">

<p>I wanted to create animations between each page, each component morphing into different forms as the user navigates through the site. However, this presented a problem. Typically, in order to animate across page transitions on the web, you need a <em>single page app</em>, where all of the content and structure of the site is loaded at once and each page transition just hides (and shows) different parts of the page. My problem was, I already had a multi-page static website, and I didn't want to rewrite the entire thing to add these page transitions. As a result, I was going to have to account for a browser refresh between each page.</p>

<p>To solve this problem, I wrote a JavaScript library that choreographs entrance and exit animations between multiple website pages, hides the browser refresh, and removes the need for a single page app. </p>

<h3>How it works</h3>

<p>In order for <code>pangea.js</code> to work, the web designer must first take every pair of pages, imagine a common visual state between them, and code each one in CSS. After instatiating the library on each page, <code>pangea.js</code> handles the rest. When you click a link, the following happens:</p>

<ol>
    <li>The library inspects the link's <code>href</code> property, to figure out where you're trying to go. </li>
    <li>If the destination is a known page with a shared state, add a class to the body, triggering CSS that animates the page to the shared visual state.</li>
    <li>Once in the shared state, the page refresh is triggered by modifying <code>window.location</code>.</li>
    <li>On every new page, trigger entrance animations from the shared visual state to the new page.</li>
</ol>

<p>The effect is pretty smooth:</p>

<figure

    style="padding-bottom: 62.5%"

    class="video disable-cursor">
    <iframe src="https://www.youtube.com/embed/vaO1mrSlRWg?loop=1&controls=0&mute=1&autoplay=1&playlist=vaO1mrSlRWg&showinfo=0&modestbranding=1&rel=0" frameborder="0" allowfullscreen></iframe>
</figure>


<p>The result is one fluid animation between pages and a hidden page refresh. (You can find the refresh by watching Chrome's URL label in the lower left corner.) By animating to and from a simple shared state and leveraging the browser's asset caching, the browser's page change often takes less than 100ms, the <a href="https://www.nngroup.com/articles/response-times-3-important-limits/">lower limit for human-perceptable delay</a>.</p>

<h3>Using the library</h3>

<p>The first step for using <code>pangea.js</code> is writing markup. In order for the library to know when a page animation is complete, simply mark an element on the page with an ID. Here, I use <code>last-to-animate</code>.</p>

<figure class="highlight"><pre><code class="language-html" data-lang="html"><span class="c">&lt;!-- 1. Include the pangea.js library --&gt;</span>
<span class="nt">&lt;script </span><span class="na">src=</span><span class="s">"pangea.min.js"</span><span class="nt">&gt;&lt;/script&gt;</span>

<span class="c">&lt;!-- 2. Tag an element as being the last to animate, using any ID you see fit --&gt;</span>
<span class="nt">&lt;h1&gt;</span>Test webpage<span class="nt">&lt;/h1&gt;</span>
<span class="nt">&lt;p&gt;&lt;a</span> <span class="na">href=</span><span class="s">"/about"</span><span class="nt">&gt;</span>More about me<span class="nt">&lt;/a&gt;&lt;/p&gt;</span>
<span class="nt">&lt;p</span> <span class="na">id=</span><span class="s">"last-to-animate"</span><span class="nt">&gt;</span>This element is last to animate<span class="nt">&lt;/p&gt;</span></code></pre></figure>

<p>Next, for each page, add styles that react to various classes being added to the <code>&lt;body&gt;</code>. In order to achieve smooth animations, this will require one entrance animation per page from the shared state, and one exit animation to the shared state for each page the source page links to.</p>

<figure class="highlight"><pre><code class="language-css" data-lang="css"><span class="c">/*
 * Example default styles.
 */</span>
<span class="nt">body</span> <span class="p">{</span>
    <span class="py">backgrond-color</span><span class="p">:</span> <span class="no">white</span><span class="p">;</span>
    <span class="c">/* We use CSS transitions to create the animations. */</span>
    <span class="nl">transition</span><span class="p">:</span> <span class="m">0.3s</span> <span class="n">ease</span> <span class="n">background</span><span class="p">;</span>
<span class="p">}</span>

<span class="nt">h1</span><span class="o">,</span> <span class="nt">p</span> <span class="p">{</span>
    <span class="nl">opacity</span><span class="p">:</span> <span class="m">1</span><span class="p">;</span>
    <span class="nl">transition</span><span class="p">:</span> <span class="m">0.3s</span> <span class="n">ease</span> <span class="n">opacity</span><span class="p">;</span>
<span class="p">}</span>

<span class="c">/*
 * Example animation styles.
 *
 * Here, we fade out text and fade the background to black when the
 * Pangea library gives the body the animating-to-about-page class.
 */</span>
<span class="nt">body</span><span class="nc">.animating-to-about-page</span> <span class="p">{</span>
    <span class="nl">background-color</span><span class="p">:</span> <span class="no">black</span><span class="p">;</span>
<span class="p">}</span>

<span class="nt">body</span><span class="nc">.animating-to-about-page</span> <span class="nt">h1</span><span class="o">,</span>
<span class="nt">body</span><span class="nc">.animating-to-about-page</span> <span class="nt">p</span> <span class="p">{</span>
    <span class="nl">opacity</span><span class="p">:</span> <span class="m">0</span><span class="p">;</span>
<span class="p">}</span></code></pre></figure>

<p>Finally, instantiate the <code>pangea.js</code> library. On each page, register each destination page that should be tracked, the body class to trigger the animation, and the last element to animate.</p>

<figure class="highlight"><pre><code class="language-js" data-lang="js"><span class="cm">/*
 * When we click links to the /about page, the library gives the body the
 * animating-to-about-page class.  When the element with ID last-to-animate
 * is done transitioning, we will navigate to the /about page.
 */</span>
<span class="kd">var</span> <span class="nx">pangea</span> <span class="o">=</span> <span class="k">new</span> <span class="nx">Pangea</span><span class="p">()</span>
    <span class="p">.</span><span class="nx">register</span><span class="p">(</span><span class="sr">/</span><span class="se">\/</span><span class="sr">about/</span><span class="p">,</span> <span class="dl">'</span><span class="s1">last-to-animate</span><span class="dl">'</span><span class="p">,</span> <span class="dl">'</span><span class="s1">animating-to-about-page</span><span class="dl">'</span><span class="p">)</span>
    <span class="p">.</span><span class="nx">enable</span><span class="p">();</span></code></pre></figure>

<p>As you may notice, the syntax is somewhat verbose; this is an intentional trade-off. Because there is no shared communication between pages on this type of flat HTML site, each pair of pages must be manually registered and styled. This results in a tiny package size of just 1.4KB minified and gzipped.</p>



<figure class="progressive-image "
        data-small="/img/res/400/projects/pangea.png"
        data-medium="/img/res/800/projects/pangea.png"
        data-large="/img/res/1600/projects/pangea.png"
        data-raw="/img/res/raw/projects/pangea.png"
        data-alt="Pangea"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 50.0%"></div>
    <img class="thumbnail"
        alt="Pangea"
        src="/img/res/20/projects/pangea.png"alt="">



</figure>


<h5>The <code>pangea.js</code> logo, courtesy of <a href="http://jhil.co">Jeff Hilnbrand</a>.</h5>

<h3>Scaling</h3>

<p>One of the tricky things about using <code>pangea.js</code> is achieving the sub-100ms subsequent page load times. It was easy on <a href="https://worldaftercapital.org">worldaftercapital.org</a> because the site was relatively lightweight. I was worried that it wouldn't scale to heavier static sites. So, when we decided to redesign <a href="https://minimill.co">Minimill's portfolio site</a>, we made transitions a centerpiece:</p>

<figure

    style="padding-bottom: 59%"

    class="video disable-cursor">
    <iframe src="https://www.youtube.com/embed/TajUUbg_Q94?loop=1&controls=0&mute=1&autoplay=1&playlist=TajUUbg_Q94&showinfo=0&modestbranding=1&rel=0" frameborder="0" allowfullscreen></iframe>
</figure>


<p>Minimill's site is much heavier than World After Capital's. However, the browser does a lot of heavy lifting, creating a seamless animation between each page. In the case of the project sub-pages, they even share an image (the open laptop) which sees no flicker.</p>

<p>We could have built Minimill's site as a single page application, but then we pay the cost of loading a large JavaScript bundle at the initial load. This means major slowdown, especially on mobile or with poor connectivity. With <code>pangea.js</code>, we essentially disable the entire library on mobile, and the site behaves as you'd expect. No animations, just regular links between HTML.</p>

<p>There are certainly cases where <code>pangea.js</code> isn't perfect, but for flat, static websites that place a priority on performance and mobile experience, I think it's an elegant solution.</p>

<p><em>Like all of Minimill's tooling, <code>pangea.js</code> is open source. Please check out the documented source, and submit an issue or pull request if you think it could work even better. Thanks in advance!</em></p>
