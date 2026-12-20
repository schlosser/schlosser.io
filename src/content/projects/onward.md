---
hero_style: none
cta: Check it out
link: https://onward.to/
title: Onward
date: 2019-06-05
featured_image: projects/onward-logo.png
redirect_from:
  - /onward/
description: Earlier this year, my friend Jeff Hilnbrand and I decided to finally build the side project we had been scheming on for over a year. The result was Onward, a travel blogging platform intended for amateurs and pros alike.
format: html
---

<p>Earlier this year, my friend <a href="https://jhil.co">Jeff Hilnbrand</a> and I decided to finally build the side project we had been scheming on for over a year. The result was <a href="https://onward.to">Onward</a>, a travel blogging platform intended for amateurs and pros alike.</p>

<p>This project was also one of the larger React and Redux projects I've worked on. I also made the choice early on to use Firebase for my web services (metadata database, object storage, hosting). While I love the Firebase APIs on their own, wiring them together with React and Redux was a little messy. Neverless, once I got it all setup, my development velocity was awesome. I love the way the MVP turned out:</p>

</section>
<div class="image-set">
    <div class="large">


<figure class="progressive-image with-viewer"
        data-small="/img/res/400/projects/onward-home.png"
        data-medium="/img/res/800/projects/onward-home.png"
        data-large="/img/res/1600/projects/onward-home.png"
        data-raw="/img/res/raw/projects/onward-home.png"
        data-alt="Onward home"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 60.06006006006006%"></div>
    <img class="thumbnail"
        alt="Onward home"
        src="/img/res/20/projects/onward-home.png"alt="">



</figure>




<figure class="progressive-image with-viewer"
        data-small="/img/res/400/projects/onward-grid.png"
        data-medium="/img/res/800/projects/onward-grid.png"
        data-large="/img/res/1600/projects/onward-grid.png"
        data-raw="/img/res/raw/projects/onward-grid.png"
        data-alt="Onward grid"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 60.06006006006006%"></div>
    <img class="thumbnail"
        alt="Onward grid"
        src="/img/res/20/projects/onward-grid.png"alt="">



</figure>


    </div>
    <div class="large">


<figure class="progressive-image with-viewer"
        data-small="/img/res/400/projects/onward-hero.png"
        data-medium="/img/res/800/projects/onward-hero.png"
        data-large="/img/res/1600/projects/onward-hero.png"
        data-raw="/img/res/raw/projects/onward-hero.png"
        data-alt="Onward hero"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 60.06006006006006%"></div>
    <img class="thumbnail"
        alt="Onward hero"
        src="/img/res/20/projects/onward-hero.png"alt="">



</figure>




<figure class="progressive-image with-viewer"
        data-small="/img/res/400/projects/onward-inline.png"
        data-medium="/img/res/800/projects/onward-inline.png"
        data-large="/img/res/1600/projects/onward-inline.png"
        data-raw="/img/res/raw/projects/onward-inline.png"
        data-alt="Onward inline"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 60.06006006006006%"></div>
    <img class="thumbnail"
        alt="Onward inline"
        src="/img/res/20/projects/onward-inline.png"alt="">



</figure>


    </div>
</div>
<h5>The Medium-inspired editor encourages users to write image-rich posts.</h5>

<section class="text">

<p>I went a bit overboard on the interactions of the editor. To me, the feel of a great editor goes a long way to making me want to use it. Notice how the author chip, date, and save and publish buttons react to content being added for the first time, and the hero image being added.</p>



<figure class="progressive-image "
        data-small="/img/res/400/projects/onward-editor.gif"
        data-medium="/img/res/800/projects/onward-editor.gif"
        data-large="/img/res/1600/projects/onward-editor.gif"
        data-raw="/img/res/raw/projects/onward-editor.gif"
        data-alt="Onward editor"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 50.0%"></div>
    <img class="thumbnail"
        alt="Onward editor"
        src="/img/res/20/projects/onward-editor.gif"alt="">



</figure>


<h5>Dropping a hero image into a post is downright fun.</h5>

<p>Jeff and I were both excited about different ways to present cities in users' posts. I really like the interaction we landed on. Hovering over the map gives you a pannable / zoomable Google Map.</p>



<figure class="progressive-image "
        data-small="/img/res/400/projects/onward-city.gif"
        data-medium="/img/res/800/projects/onward-city.gif"
        data-large="/img/res/1600/projects/onward-city.gif"
        data-raw="/img/res/raw/projects/onward-city.gif"
        data-alt="Onward city"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 50.0%"></div>
    <img class="thumbnail"
        alt="Onward city"
        src="/img/res/20/projects/onward-city.gif"alt="">



</figure>


<h5>Don't you just NEED to go to Tokyo?</h5>

<p>When Jeff came up with the concept, I wasn't confident that I'd be able to replicated it without some janky <code>&lt;canvas&gt;</code> games. It turns out, CSS <code>clip-path</code> was exactly what I was looking for.</p>

<figure class="highlight"><pre><code class="language-jsx" data-lang="jsx"><span class="nx">render</span><span class="p">()</span> <span class="p">{</span>
  <span class="k">return</span> <span class="p">(</span>
    <span class="p">&lt;</span><span class="nt">div</span> <span class="na">class</span><span class="p">=</span><span class="s">"City-map"</span><span class="p">&gt;</span>
      <span class="p">&lt;</span><span class="nt">div</span> <span class="na">class</span><span class="p">=</span><span class="s">"City-map-inner"</span><span class="p">&gt;</span>
        <span class="p">&lt;</span><span class="nc">GoogleMap</span> <span class="na">location</span><span class="p">=</span><span class="si">{</span><span class="nx">location</span><span class="si">}</span> <span class="na">zoom</span><span class="p">=</span><span class="si">{</span><span class="nx">zoom</span><span class="si">}</span><span class="p">&gt;&lt;/</span><span class="nc">GoogleMap</span><span class="p">&gt;</span>
      <span class="p">&lt;/</span><span class="nt">div</span><span class="p">&gt;</span>
    <span class="p">&lt;/</span><span class="nt">div</span><span class="p">&gt;</span>
  <span class="p">);</span>
<span class="p">}</span></code></pre></figure>

<figure class="highlight"><pre><code class="language-css" data-lang="css"><span class="nc">.City-map</span> <span class="p">{</span>
  <span class="nl">height</span><span class="p">:</span> <span class="m">9rem</span><span class="p">;</span> <span class="nl">width</span><span class="p">:</span> <span class="m">9rem</span><span class="p">;</span>
<span class="p">}</span>

<span class="nc">.City-map-inner</span> <span class="p">{</span>
  <span class="nl">border-radius</span><span class="p">:</span> <span class="m">8px</span><span class="p">;</span>
  <span class="nl">clip-path</span><span class="p">:</span> <span class="nb">circle</span><span class="p">(</span><span class="m">4.5rem</span> <span class="n">at</span> <span class="m">7.5rem</span> <span class="m">7.5rem</span><span class="p">);</span>
  <span class="nl">overflow</span><span class="p">:</span> <span class="nb">hidden</span><span class="p">;</span>
  <span class="nl">position</span><span class="p">:</span> <span class="nb">absolute</span><span class="p">;</span>
  <span class="nl">top</span><span class="p">:</span> <span class="m">0</span><span class="p">;</span> <span class="nl">right</span><span class="p">:</span> <span class="m">0</span><span class="p">;</span> <span class="nl">bottom</span><span class="p">:</span> <span class="m">0</span><span class="p">;</span> <span class="nl">left</span><span class="p">:</span> <span class="m">0</span><span class="p">;</span>
  <span class="nl">transition</span><span class="p">:</span> <span class="m">0.7s</span> <span class="n">ease</span> <span class="n">all</span><span class="p">;</span>
<span class="p">}</span>

<span class="nc">.City-map</span><span class="nd">:hover</span> <span class="nc">.City-map-inner</span> <span class="p">{</span>
  <span class="nl">clip-path</span><span class="p">:</span> <span class="nb">circle</span><span class="p">(</span><span class="m">50rem</span> <span class="n">at</span> <span class="m">7.5rem</span> <span class="m">7.5rem</span><span class="p">);</span>
<span class="p">}</span></code></pre></figure>

<p>Pretty tricky! The catch is that it <a href="https://caniuse.com/#search=clip-path">doesn't have support in IE</a>, but who cares about that, anyway?</p>

<p>This project was in the works for a long time, and I'm super excited to have a first version available. Check it out at <a href="https://onward.to/" target="_blank">onward.to</a>. There's still a lot of ironing out to do, so if you'd like to contribute or suggest an improvement, please do on GitHub. Thanks in advance!</p>
