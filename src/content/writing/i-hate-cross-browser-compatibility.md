---
hero_style: large
title: I Hate Cross Browser Compatibility
date: 2014-03-01
featured_image: writing/i-hate-cross-browser-compatibility.png
order: 1
description: There comes a time where I get just bored enough that I’m restless and not so bored that I’m lazy. During these times, I code myself a website, usually from scratch. The last time was around finals season of last year, and it resulted in the first iteration of my personal website (which despite my best intentions was bloated and ugly). Anyway, it’s happened again, and so now I have a new website. Hope you enjoy it!
format: html
---

<p>There comes a time where I get just bored enough that I’m restless and not so bored that I’m lazy. During these times, I code myself a website, usually from scratch. The last time was around finals season of last year, and it resulted in the first iteration of my personal website (which despite my best intentions was bloated and ugly). Anyway, it’s happened again, and so now I have a new website. Hope you enjoy it!</p>

<p>I had a pretty simple concept for this new site and it didn’t take all that long to roll out, but along the way I ran into some pretty funky bugs, many of which almost brought me to tears.</p>



<figure class="progressive-image "
        data-small="/img/res/400/writing/who-likes-integers-anyway.gif"
        data-medium="/img/res/800/writing/who-likes-integers-anyway.gif"
        data-large="/img/res/1600/writing/who-likes-integers-anyway.gif"
        data-raw="/img/res/raw/writing/who-likes-integers-anyway.gif"
        data-alt="Who likes integers anyway"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 26.33658151171978%"></div>
    <img class="thumbnail"
        alt="Who likes integers anyway"
        src="/img/res/20/writing/who-likes-integers-anyway.gif"alt="">



</figure>



<h2>The Rotating Tagline</h2>

<p>My new website was really supposed to be simple, I swear. Just my name, how to contact me, and a blog post or three. After I drew together a mockup however, I quickly began to feel that I needed something more fun. From that urge came the idea for a rotating tagline. I could just throw a couple of sentences in to JavaScript and have it cycle through them. Simple.</p>

<p>The basic pseudo-code for my JavaScript is as follows:</p>

<figure class="highlight"><pre><code class="language-python" data-lang="python"><span class="n">every</span> <span class="mi">6</span> <span class="n">seconds</span><span class="p">:</span>
    <span class="n">do</span><span class="p">:</span>
        <span class="n">newSentance</span> <span class="p">:</span><span class="o">=</span> <span class="n">someRandomSentance</span><span class="p">()</span>
    <span class="k">while</span> <span class="n">numWordsShared</span><span class="p">(</span><span class="n">newSentance</span><span class="p">,</span> <span class="n">currentSentance</span><span class="p">)</span> <span class="o">&lt;</span> <span class="mi">1</span>
    <span class="k">for</span> <span class="n">each</span> <span class="n">newWord</span><span class="p">,</span> <span class="n">oldWord</span> <span class="ow">in</span> <span class="n">newSentance</span><span class="p">,</span> <span class="n">currentSentance</span><span class="p">:</span>
            <span class="k">if</span> <span class="n">newWord</span> <span class="o">!=</span> <span class="n">oldWord</span><span class="p">:</span>
                <span class="n">oldWord</span><span class="p">.</span><span class="n">fadeOut</span><span class="p">()</span>
                <span class="n">containerForWord</span><span class="p">.</span><span class="n">resize</span><span class="p">(</span><span class="n">newWord</span><span class="p">.</span><span class="n">width</span><span class="p">())</span>
                <span class="n">newWord</span><span class="p">.</span><span class="n">fadeIn</span><span class="p">()</span>
        <span class="n">currentSentance</span> <span class="p">:</span><span class="o">=</span> <span class="n">newSentance</span></code></pre></figure>

<p>Challenges here start with <code>newWord.width()</code>. How do you find the width of arbitrary text in JavaScript? My first instinct was to write some function that takes the text size and number of characters and interpolates, but as you can imagine this was a nightmare on one browser, never mind multiple. Even if I were to have used a fixed width font (I considered it), slight differences in text rendering yield jumps in the animation, or text that is cut off. No, I’d have to try something else.</p>

<p>After some creative Googling, I found and adapted a function that calculates text width by creating an invisible text element on the page with the same styling as the text in question. Take a look:</p>

<figure class="highlight"><pre><code class="language-js" data-lang="js"><span class="kd">function</span> <span class="nx">calculateWordWidth</span><span class="p">(</span><span class="nx">text</span><span class="p">,</span> <span class="nx">classes</span><span class="p">)</span> <span class="p">{</span>
    <span class="nx">classes</span> <span class="o">=</span> <span class="nx">classes</span> <span class="o">||</span> <span class="p">[];</span>
    <span class="nx">classes</span><span class="p">.</span><span class="nx">push</span><span class="p">(</span><span class="dl">'</span><span class="s1">textDimensionCalculation</span><span class="dl">'</span><span class="p">);</span>
    <span class="kd">var</span> <span class="nx">div</span> <span class="o">=</span> <span class="nb">document</span><span class="p">.</span><span class="nx">createElement</span><span class="p">(</span><span class="dl">'</span><span class="s1">div</span><span class="dl">'</span><span class="p">);</span>
    <span class="nx">div</span><span class="p">.</span><span class="nx">setAttribute</span><span class="p">(</span><span class="dl">'</span><span class="s1">class</span><span class="dl">'</span><span class="p">,</span> <span class="nx">classes</span><span class="p">.</span><span class="nx">join</span><span class="p">(</span><span class="dl">'</span><span class="s1"> </span><span class="dl">'</span><span class="p">));</span>
    <span class="nx">div</span><span class="p">.</span><span class="nx">innerHTML</span> <span class="o">=</span> <span class="nx">text</span><span class="p">;</span>
    <span class="nb">document</span><span class="p">.</span><span class="nx">body</span><span class="p">.</span><span class="nx">appendChild</span><span class="p">(</span><span class="nx">div</span><span class="p">);</span>
    <span class="kd">var</span> <span class="nx">width</span> <span class="o">=</span> <span class="nx">jQuery</span><span class="p">(</span><span class="nx">div</span><span class="p">).</span><span class="nx">outerWidth</span><span class="p">(</span><span class="kc">true</span><span class="p">);</span>
    <span class="nx">div</span><span class="p">.</span><span class="nx">parentNode</span><span class="p">.</span><span class="nx">removeChild</span><span class="p">(</span><span class="nx">div</span><span class="p">);</span>
    <span class="k">return</span> <span class="nx">width</span><span class="p">;</span>
<span class="p">}</span></code></pre></figure>

<p>Fairly straightforward, but definitely non-obvious. The element is created, given all the classes passed in, and then given the testDimensionCalculation class, which makes it invisible and absolutely positioned (as to not interfere with any elements the user can see):</p>

<figure class="highlight"><pre><code class="language-css" data-lang="css"><span class="nc">.textDimensionCalculation</span> <span class="p">{</span>
    <span class="nl">position</span><span class="p">:</span> <span class="nb">absolute</span><span class="p">;</span>
    <span class="nl">visibility</span><span class="p">:</span> <span class="nb">hidden</span><span class="p">;</span>
    <span class="nl">height</span><span class="p">:</span> <span class="nb">auto</span><span class="p">;</span>
    <span class="nl">width</span><span class="p">:</span> <span class="nb">auto</span><span class="p">;</span>
    <span class="nl">display</span><span class="p">:</span> <span class="n">inline-block</span><span class="p">;</span>
    <span class="nl">white-space</span><span class="p">:</span> <span class="nb">nowrap</span><span class="p">;</span>
<span class="p">}</span></code></pre></figure>

<p>After the width of the <code>&lt;div&gt;</code> is calculated, it is destroyed.</p>

<p>With the width of the text determined, the next step would be to implement the word replacement. The markup, it turns out, was more challenging than I would have expected. My first instinct was to wrap each word in a <code>&lt;span&gt;</code>, and manipulate them in JavaScript:</p>

<figure class="highlight"><pre><code class="language-html" data-lang="html"><span class="nt">&lt;div</span> <span class="na">class=</span><span class="s">"sentence"</span><span class="nt">&gt;</span>
    I <span class="nt">&lt;span</span> <span class="na">class=</span><span class="s">"verb"</span><span class="nt">&gt;</span>verb<span class="nt">&lt;/span&gt;</span>
    <span class="nt">&lt;span</span> <span class="na">class=</span><span class="s">"obj"</span><span class="nt">&gt;</span>object<span class="nt">&lt;/span&gt;</span>
    <span class="nt">&lt;span</span> <span class="na">class=</span><span class="s">"preposition"</span><span class="nt">&gt;</span>preposition<span class="nt">&lt;/span&gt;</span>
    <span class="nt">&lt;span</span> <span class="na">class=</span><span class="s">"noun"</span><span class="nt">&gt;</span>noun<span class="nt">&lt;/span&gt;</span>.
<span class="nt">&lt;/div&gt;</span></code></pre></figure>

<p>Consider animating from the word “preposition” to the word “about”, however. When the width of the <code>&lt;span&gt;</code> is animated, the text starts to break up into multiple lines , and the height of the <code>&lt;span&gt;</code> increases randomly. This causes spastic jumping of different words during the animation. In order to smoothly animate words, I put each <code>&lt;span&gt;</code> in a container, and added another <code>&lt;span&gt;</code> to control the actual width of the container. Both <code>&lt;span&gt;</code> elements contain the same text, but one has an invisible class, and the other has a visible class.</p>

<figure class="highlight"><pre><code class="language-js" data-lang="js"><span class="o">&lt;</span><span class="nx">div</span> <span class="kd">class</span><span class="o">=</span><span class="dl">"</span><span class="s2">sentence</span><span class="dl">"</span><span class="o">&gt;</span>
    <span class="nx">I</span>
    <span class="o">&lt;</span><span class="nx">div</span> <span class="kd">class</span><span class="o">=</span><span class="dl">"</span><span class="s2">word verb</span><span class="dl">"</span><span class="o">&gt;</span>
        <span class="o">&lt;</span><span class="nx">span</span> <span class="kd">class</span><span class="o">=</span><span class="dl">"</span><span class="s2">verb</span><span class="dl">"</span><span class="o">&gt;</span><span class="nx">verb</span><span class="o">&lt;</span><span class="sr">/span</span><span class="err">&gt;
</span>        <span class="o">&lt;</span><span class="nx">span</span> <span class="kd">class</span><span class="o">=</span><span class="dl">"</span><span class="s2">verb</span><span class="dl">"</span><span class="o">&gt;</span><span class="nx">verb</span><span class="o">&lt;</span><span class="sr">/span</span><span class="err">&gt;
</span>    <span class="o">&lt;</span><span class="sr">/div</span><span class="err">&gt;
</span>    <span class="p">...</span></code></pre></figure>

<figure class="highlight"><pre><code class="language-css" data-lang="css"><span class="nc">.word</span> <span class="p">{</span>
    <span class="nl">display</span><span class="p">:</span> <span class="n">inline-block</span><span class="p">;</span>
    <span class="nl">height</span><span class="p">:</span> <span class="m">2.5rem</span><span class="p">;</span>
    <span class="nl">position</span><span class="p">:</span> <span class="nb">relative</span><span class="p">;</span>
    <span class="nl">text-align</span><span class="p">:</span> <span class="nb">center</span><span class="p">;</span>
    <span class="nl">overflow</span><span class="p">:</span> <span class="nb">hidden</span><span class="p">;</span>
<span class="p">}</span>

<span class="nc">.word</span> <span class="nt">span</span> <span class="p">{</span>
    <span class="nl">top</span><span class="p">:</span> <span class="m">0</span><span class="p">;</span>
    <span class="nl">position</span><span class="p">:</span> <span class="nb">relative</span><span class="p">;</span>
    <span class="nl">overflow</span><span class="p">:</span> <span class="nb">hidden</span><span class="p">;</span>
    <span class="nl">display</span><span class="p">:</span> <span class="n">inline-block</span><span class="p">;</span>
<span class="p">}</span>

<span class="nc">.visible</span> <span class="p">{</span>
    <span class="nl">height</span><span class="p">:</span> <span class="m">2.5rem</span><span class="p">;</span>
    <span class="nl">display</span><span class="p">:</span> <span class="nb">inline</span><span class="p">;</span>
    <span class="nl">position</span><span class="p">:</span> <span class="nb">absolute</span><span class="p">;</span>
    <span class="nl">bottom</span><span class="p">:</span> <span class="m">0</span><span class="p">;</span>
    <span class="nl">right</span><span class="p">:</span><span class="m">0</span><span class="p">;</span>
    <span class="nl">left</span><span class="p">:</span> <span class="m">0</span><span class="p">;</span>
<span class="p">}</span>

<span class="nc">.invisible</span> <span class="p">{</span>
    <span class="nl">visibility</span><span class="p">:</span> <span class="nb">hidden</span><span class="p">;</span>
<span class="p">}</span></code></pre></figure>

<p>The way this works is that the container doesn’t ever have a width applied to it, rather the invisible <code>&lt;span&gt;</code> expands and shrinks. The visible <code>&lt;span&gt;</code> has absolute positioning, so it has no influence on the size of its container. Then, in order to change between to words, I fade out the visible <code>&lt;span&gt;</code>, animate theinvisible <code>&lt;span&gt;</code> to the new width, and then fade in the visible <code>&lt;span&gt;</code>.</p>

<p>For alignment reasons, and because <code>&lt;div&gt;</code>s around all the words removes whitespace, I actually had to add <code>&lt;div class=”word”&gt;</code> elements containing just <code>&amp;nbsp;</code> and wrap <code>I</code> and <code>.</code> in <code>&lt;div&gt;</code> tags as well.</p>

<figure class="highlight"><pre><code class="language-html" data-lang="html"><span class="nt">&lt;div</span> <span class="na">class=</span><span class="s">"sentence"</span><span class="nt">&gt;</span>
    <span class="nt">&lt;div</span> <span class="na">class=</span><span class="s">"word"</span><span class="nt">&gt;</span>
        <span class="nt">&lt;span&gt;</span>I<span class="nt">&lt;/span&gt;</span>
    <span class="nt">&lt;/div&gt;&lt;div</span> <span class="na">class=</span><span class="s">"word"</span><span class="nt">&gt;</span>
        <span class="nt">&lt;span&gt;</span><span class="ni">&amp;nbsp;</span><span class="nt">&lt;/span&gt;</span>
    <span class="nt">&lt;/div&gt;&lt;div</span> <span class="na">class=</span><span class="s">"word verb"</span><span class="nt">&gt;</span>
        <span class="nt">&lt;span</span> <span class="na">class=</span><span class="s">"visible"</span><span class="nt">&gt;</span>verb<span class="nt">&lt;/span&gt;</span>
        <span class="nt">&lt;span</span> <span class="na">class=</span><span class="s">"invisible"</span><span class="nt">&gt;</span>verb<span class="nt">&lt;/span&gt;</span>
    <span class="nt">&lt;/div&gt;&lt;div</span> <span class="na">class=</span><span class="s">"word"</span><span class="nt">&gt;</span>
        <span class="nt">&lt;span&gt;</span><span class="ni">&amp;nbsp;</span><span class="nt">&lt;/span&gt;</span>
    <span class="nt">&lt;/div&gt;&lt;div</span> <span class="na">class=</span><span class="s">"word obj"</span><span class="nt">&gt;</span>
        <span class="nt">&lt;span&gt;</span>object class="visible"<span class="nt">&lt;/span&gt;</span>
        <span class="nt">&lt;span</span> <span class="na">class=</span><span class="s">"invisible"</span><span class="nt">&gt;</span>object<span class="nt">&lt;/span&gt;</span>
    <span class="nt">&lt;/div&gt;&lt;div&gt;</span>
    ...</code></pre></figure>

<p>I had never heard of this being a problem before, but I actually ran into whitespace issues between the &lt;div&gt; elements that are <code>display: inline-block;</code>, which was solved most simply <a href="http://css-tricks.com/fighting-the-space-between-inline-block-elements/">by removing any space after the closing tag of the <code>&lt;div&gt;</code></a> (<code>&lt;/div&gt;&lt;div class=...</code>). It was a massive pain across different browsers. Some browsers would display the sentence just as I expected, others would cut off part of the words, others would have an unnatural amount of spacing, etc. The whitespace logic of HTML still deceives me, and because it’s so loosely defined, there’s no way to understand whether or not you’re being compliant.</p>



<figure class="progressive-image "
        data-small="/img/res/400/writing/i-hate-cross-browser-compatibility-scroll.gif"
        data-medium="/img/res/800/writing/i-hate-cross-browser-compatibility-scroll.gif"
        data-large="/img/res/1600/writing/i-hate-cross-browser-compatibility-scroll.gif"
        data-raw="/img/res/raw/writing/i-hate-cross-browser-compatibility-scroll.gif"
        data-alt="I hate cross browser compatibility scroll"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 66.8002672010688%"></div>
    <img class="thumbnail"
        alt="I hate cross browser compatibility scroll"
        src="/img/res/20/writing/i-hate-cross-browser-compatibility-scroll.gif"alt="">



</figure>



<h2>Animated Name Abbreviation</h2>

<p>When I was designing my blog, I wanted a fairly chromeless interface. I don’t need any fancy widgets, menus, other links, or pages. My website is really just the splash page and my blog, so there really isn’t anywhere else to go. I did want a link back to the splash page from the blog though, so without any navigation bar there wasn’t really any place to put it.</p>

<p>Enter my ridiculous idea for my name to animate into my initials and pin to the upper left corner of the screen as you scroll down the page. I made it work for screens wider than 1024px, and lucky for me this behavior doesn’t make sense on any smaller screens (because even if it did the JavaScript couldn’t run on the mobile devices).</p>

<p>In order to achieve this, I calculate the percentage left in the animation as the (positive) percent of the total distance between the title and the top of the page that the user has scrolled:</p>

<figure class="highlight"><pre><code class="language-js" data-lang="js"><span class="kd">var</span> <span class="nx">distanceToTop</span> <span class="o">=</span> <span class="nx">$title</span><span class="p">.</span><span class="nx">offset</span><span class="p">().</span><span class="nx">top</span> <span class="o">-</span> <span class="nx">$</span><span class="p">(</span><span class="nb">window</span><span class="p">).</span><span class="nx">scrollTop</span><span class="p">();</span>
<span class="p">...</span>
<span class="kd">var</span> <span class="nx">percentageLeft</span> <span class="o">=</span> <span class="nb">Math</span><span class="p">.</span><span class="nx">max</span><span class="p">(</span><span class="nx">distanceToTop</span><span class="p">,</span> <span class="mi">0</span><span class="p">)</span><span class="o">/</span><span class="nx">$title</span><span class="p">.</span><span class="nx">offset</span><span class="p">().</span><span class="nx">top</span><span class="p">;</span></code></pre></figure>

<p>So if the Title is 200px from the top of the screen, and the window has been scrolled 100px, then the animation will be 50% complete.</p>

<p>Now what is being animated? I separate all the parts of my name into fragments, and animate each one appropriately. This way, I can animate the lowercase letters and the spaces between my first, middle, and last name to zero, leaving my initials untouched.</p>

<figure class="highlight"><pre><code class="language-html" data-lang="html"><span class="nt">&lt;div</span> <span class="na">class=</span><span class="s">"name-fragment"</span><span class="nt">&gt;</span>
  <span class="nt">&lt;span&gt;</span>D<span class="nt">&lt;/span&gt;</span>
  <span class="nt">&lt;/div&gt;&lt;div</span> <span class="na">class=</span><span class="s">"name-fragment fragment-first"</span><span class="nt">&gt;</span>
  <span class="nt">&lt;span&gt;</span>an<span class="nt">&lt;/span&gt;</span>
  <span class="nt">&lt;/div&gt;&lt;div</span> <span class="na">class=</span><span class="s">"name-fragment fragment-nbsp"</span><span class="nt">&gt;</span>
  <span class="nt">&lt;span&gt;</span><span class="ni">&amp;nbsp;</span><span class="nt">&lt;/span&gt;</span>
  <span class="nt">&lt;/div&gt;&lt;div</span> <span class="na">class=</span><span class="s">"name-fragment"</span><span class="nt">&gt;</span>
  <span class="nt">&lt;span&gt;</span>R<span class="nt">&lt;/span&gt;</span>
  <span class="nt">&lt;/div&gt;&lt;div</span> <span class="na">class=</span><span class="s">"name-fragment fragment-nbsp"</span><span class="nt">&gt;</span>
  <span class="nt">&lt;span&gt;</span><span class="ni">&amp;nbsp;</span><span class="nt">&lt;/span&gt;</span>
  <span class="nt">&lt;/div&gt;&lt;div</span> <span class="na">class=</span><span class="s">"name-fragment"</span><span class="nt">&gt;</span>
  <span class="nt">&lt;span&gt;</span>S<span class="nt">&lt;/span&gt;</span>
  <span class="nt">&lt;/div&gt;&lt;div</span> <span class="na">class=</span><span class="s">"name-fragment fragment-last"</span><span class="nt">&gt;</span>
  <span class="nt">&lt;span&gt;</span>chlosser<span class="nt">&lt;/span&gt;</span>
<span class="nt">&lt;/div&gt;</span></code></pre></figure>

<p>I used the same <code>calculateWordWidth()</code> function to find the starting and ending widths of all of the name-fragment <code>&lt;div&gt;</code>s, and then I animated each of them incrementally from the starting to ending width based on percentageLeft.</p>

<p>That process is pretty simple: figure out what stage of animation each piece should be in based on the distance scrolled from the top of the page, and then animate each element’s width appropriately. Where things get complicated is making this process responsive to screen size changes and compatible with multiple browsers.</p>

<h2>Making it all Cross-Browser Compatible</h2>

<p>I knew I wanted my name to stay at the top of the page on mobile, but that brought up the problem of what if a desktop user was part of the way down the page and then resized from full width to tablet width or vice versa. I already had my animation function <code>updateTitle()</code> bound to the window scroll event, but then I realized that I also needed to bind it to window resize:</p>

<figure class="highlight"><pre><code class="language-js" data-lang="js"><span class="nx">$</span><span class="p">(</span><span class="nb">window</span><span class="p">).</span><span class="nx">scroll</span><span class="p">(</span><span class="nx">updateTitle</span><span class="p">);</span>
<span class="nb">window</span><span class="p">.</span><span class="nx">addEventListener</span><span class="p">(</span><span class="dl">'</span><span class="s1">resize</span><span class="dl">'</span><span class="p">,</span> <span class="nx">updateTitle</span><span class="p">);</span></code></pre></figure>

<p>Then, in <code>updateTitle()</code> I either update the animation if the screen is desktop width, or set the title to be at the top of the page on tablets and mobile.</p>

<figure class="highlight"><pre><code class="language-js" data-lang="js"><span class="kd">function</span> <span class="nx">updateTitle</span><span class="p">()</span> <span class="p">{</span>
    <span class="k">if</span> <span class="p">(</span><span class="nx">$</span><span class="p">(</span><span class="nb">window</span><span class="p">).</span><span class="nx">width</span><span class="p">()</span> <span class="o">&amp;</span><span class="nx">gt</span><span class="p">;</span> <span class="mi">1024</span><span class="p">)</span> <span class="p">{</span>
        <span class="c1">// Animate the title's width appropriately</span>
        <span class="p">...</span>
    <span class="p">}</span>
    <span class="k">else</span> <span class="p">{</span>
        <span class="nx">doMobile</span><span class="p">();</span>
    <span class="p">}</span>
<span class="p">}</span>

<span class="kd">function</span> <span class="nx">doMobile</span><span class="p">()</span> <span class="p">{</span>
    <span class="c1">// I set everything to it's original width and ensure that the</span>
    <span class="c1">// title isn't fixed to the side of the screen.</span>
    <span class="nx">$title</span><span class="p">.</span><span class="nx">removeClass</span><span class="p">(</span><span class="dl">"</span><span class="s2">fixed</span><span class="dl">"</span><span class="p">);</span>
    <span class="nx">$fragmentNBSP</span><span class="p">.</span><span class="nx">css</span><span class="p">({</span><span class="dl">"</span><span class="s2">width</span><span class="dl">"</span><span class="p">:</span> <span class="nx">nbspWidth</span><span class="p">()});</span>
    <span class="nx">$title</span><span class="p">.</span><span class="nx">css</span><span class="p">({</span><span class="dl">"</span><span class="s2">width</span><span class="dl">"</span><span class="p">:</span> <span class="nx">titleOriginalWidth</span><span class="p">()});</span>
    <span class="nx">$fragmentFirst</span><span class="p">.</span><span class="nx">css</span><span class="p">({</span><span class="dl">"</span><span class="s2">width</span><span class="dl">"</span><span class="p">:</span> <span class="nx">fragmentFirstOriginalWidth</span><span class="p">()});</span>
    <span class="nx">$fragmentLast</span><span class="p">.</span><span class="nx">css</span><span class="p">({</span><span class="dl">"</span><span class="s2">width</span><span class="dl">"</span><span class="p">:</span> <span class="nx">fragmentLastOriginalWidth</span><span class="p">()});</span>
    <span class="nx">$fragmentFirstInnerText</span><span class="p">.</span><span class="nx">css</span><span class="p">({</span><span class="dl">"</span><span class="s2">width</span><span class="dl">"</span><span class="p">:</span> <span class="nx">fragmentFirstOriginalWidth</span><span class="p">()});</span>
    <span class="nx">$fragmentLastInnerText</span><span class="p">.</span><span class="nx">css</span><span class="p">({</span><span class="dl">"</span><span class="s2">width</span><span class="dl">"</span><span class="p">:</span> <span class="nx">fragmentLastOriginalWidth</span><span class="p">()});</span>
<span class="p">}</span></code></pre></figure>

<p>Seems right, but I had forgotten something: orientation changes on mobile. Because when you rotate the screen neither the page scroll event or the window resize event are called, <code>updateTitle()</code> is never called despite the fact that the window size is different, and therefore all the elements are lined up improperly.</p>

<p>The fix is easy, but I’m lucky I caught this, it’s not often that I rotate my device in the middle of browsing a web page.</p>

<figure class="highlight"><pre><code class="language-js" data-lang="js"><span class="nb">window</span><span class="p">.</span><span class="nx">addEventListener</span><span class="p">(</span><span class="dl">'</span><span class="s1">orientationchange</span><span class="dl">'</span><span class="p">,</span> <span class="nx">updateTitle</span><span class="p">);</span></code></pre></figure>

<p>I didn’t know about this until it started causing me trouble, but apparently, scrolling with a scroll wheel on a mouse is actually different from the browser’s perspective than scrolling on a trackpad. As a result, when I used a traditional mouse to scroll on my site, sometimes the <code>updateTitle()</code> function would not be called, or would be called unpredictably.</p>

<p>The fix should have been easy: bind <code>updateTitle()</code> to the wheel event in JavaScript and call it a day.</p>

<figure class="highlight"><pre><code class="language-js" data-lang="js"><span class="nb">window</span><span class="p">.</span><span class="nx">addEventListener</span><span class="p">(</span><span class="dl">'</span><span class="s1">wheel</span><span class="dl">'</span><span class="p">,</span> <span class="nx">updateTitle</span><span class="p">);</span></code></pre></figure>

<p>I thought this would be good enough, I was wrong. It turns out that both thescroll and wheel events will get called when you scroll down the page; it doesn’t matter what actual device is being used to do the scrolling. As result, sometimes I would scroll down the page just fast enough and my code would <code>callupdateTitle()</code> twice, and the result would be a miscalculation of where the title belonged on the page. This is because sometimes an event would be triggered when the user was near the top, but only resolve when they had scrolled down a ways, causing the title to float somewhere in the middle of a blog post — very annoying. To solve this problem, I had to make clever use of <a href="https://developer.mozilla.org/en-US/docs/Web/API/Window.setTimeout"><code>setTimeout()</code></a> and<a href="https://developer.mozilla.org/en-US/docs/Web/API/window.clearTimeout"><code>clearTimeout()</code></a>.</p>

<p><code>setTimeout()</code> is a function that takes a function and an amount of time, and will execute that function in that amount of time. The original call returns the id of the timeout, so it can be referenced later. <code>clearTimeout()</code> takes a timeout id and will clear it, so the function call will never happen.</p>

<figure class="highlight"><pre><code class="language-js" data-lang="js"><span class="cm">/* Should run myFunction() in 1 second */</span>
<span class="kd">var</span> <span class="nx">id</span> <span class="o">=</span> <span class="nx">setTimeout</span><span class="p">(</span><span class="nx">myFunction</span><span class="p">,</span> <span class="mi">1000</span><span class="p">);</span>
<span class="nx">clearTimeout</span><span class="p">(</span><span class="nx">id</span><span class="p">);</span>

<span class="kd">function</span> <span class="nx">myFunction</span><span class="p">()</span> <span class="p">{</span>
    <span class="nx">alert</span><span class="p">(</span><span class="dl">"</span><span class="s2">This never happens.</span><span class="dl">"</span><span class="p">);</span>
<span class="p">}</span></code></pre></figure>

<p>Because I only want one call to <code>updateTitle()</code> when the user scrolls, but I want them to be able to scroll on a touch screen, trackpad, arrow keys, or mouse, I have to cancel any other call to <code>updateTitle()</code> when I create a new one. Check out the before / after, it’s pretty ugly but it works:</p>

<figure class="highlight"><pre><code class="language-js" data-lang="js"><span class="cm">/* Before */</span>
<span class="nx">$</span><span class="p">(</span><span class="nb">window</span><span class="p">).</span><span class="nx">scroll</span><span class="p">(</span><span class="nx">updateTitle</span><span class="p">);</span>
<span class="nb">window</span><span class="p">.</span><span class="nx">addEventListener</span><span class="p">(</span><span class="dl">'</span><span class="s1">wheel</span><span class="dl">'</span><span class="p">,</span> <span class="nx">updateTitle</span><span class="p">);</span>
<span class="nb">window</span><span class="p">.</span><span class="nx">addEventListener</span><span class="p">(</span><span class="dl">'</span><span class="s1">orientationchange</span><span class="dl">'</span><span class="p">,</span> <span class="nx">updateTitle</span><span class="p">);</span>
<span class="nb">window</span><span class="p">.</span><span class="nx">addEventListener</span><span class="p">(</span><span class="dl">'</span><span class="s1">resize</span><span class="dl">'</span><span class="p">,</span> <span class="nx">updateTitle</span><span class="p">);</span>

<span class="cm">/* After */</span>
<span class="kd">var</span> <span class="nx">scrollTimerId</span><span class="p">,</span>
    <span class="nx">wheelTimerId</span><span class="p">,</span>
    <span class="nx">orientationchangeTimerId</span><span class="p">,</span>
    <span class="nx">resizeTimerId</span><span class="p">;</span>

<span class="nx">$</span><span class="p">(</span><span class="nb">window</span><span class="p">).</span><span class="nx">scroll</span><span class="p">(</span><span class="kd">function</span><span class="p">()</span> <span class="p">{</span>
    <span class="nx">clearTimeout</span><span class="p">(</span><span class="nx">wheelTimerId</span><span class="p">);</span>
    <span class="nx">clearTimeout</span><span class="p">(</span><span class="nx">orientationchangeTimerId</span><span class="p">);</span>
    <span class="nx">clearTimeout</span><span class="p">(</span><span class="nx">resizeTimerId</span><span class="p">);</span>
    <span class="nx">scrollTimerId</span> <span class="o">=</span> <span class="nx">setTimeout</span><span class="p">(</span><span class="nx">updateTitle</span><span class="p">,</span> <span class="mi">1</span><span class="p">);</span>
<span class="p">});</span>

<span class="nb">window</span><span class="p">.</span><span class="nx">addEventListener</span><span class="p">(</span><span class="dl">'</span><span class="s1">wheel</span><span class="dl">'</span><span class="p">,</span> <span class="kd">function</span><span class="p">()</span> <span class="p">{</span>
    <span class="nx">clearTimeout</span><span class="p">(</span><span class="nx">scrollTimerId</span><span class="p">);</span>
    <span class="nx">clearTimeout</span><span class="p">(</span><span class="nx">orientationchangeTimerId</span><span class="p">);</span>
    <span class="nx">clearTimeout</span><span class="p">(</span><span class="nx">resizeTimerId</span><span class="p">);</span>
    <span class="nx">wheelTimerId</span><span class="o">=</span> <span class="nx">setTimeout</span><span class="p">(</span><span class="nx">updateTitle</span><span class="p">,</span> <span class="mi">1</span><span class="p">);</span>
<span class="p">});</span>

<span class="nb">window</span><span class="p">.</span><span class="nx">addEventListener</span><span class="p">(</span><span class="dl">'</span><span class="s1">orientationchange</span><span class="dl">'</span><span class="p">,</span> <span class="kd">function</span><span class="p">()</span> <span class="p">{</span>
    <span class="nx">clearTimeout</span><span class="p">(</span><span class="nx">scrollTimerId</span><span class="p">);</span>
    <span class="nx">clearTimeout</span><span class="p">(</span><span class="nx">wheelTimerId</span><span class="p">);</span>
    <span class="nx">clearTimeout</span><span class="p">(</span><span class="nx">resizeTimerId</span><span class="p">);</span>
    <span class="nx">orientationchangeTimerId</span> <span class="o">=</span> <span class="nx">setTimeout</span><span class="p">(</span><span class="nx">updateTitle</span><span class="p">,</span> <span class="mi">1</span><span class="p">);</span>
<span class="p">});</span>

<span class="nb">window</span><span class="p">.</span><span class="nx">addEventListener</span><span class="p">(</span><span class="dl">'</span><span class="s1">resize</span><span class="dl">'</span><span class="p">,</span> <span class="kd">function</span><span class="p">()</span> <span class="p">{</span>
    <span class="nx">clearTimeout</span><span class="p">(</span><span class="nx">scrollTimerId</span><span class="p">);</span>
    <span class="nx">clearTimeout</span><span class="p">(</span><span class="nx">wheelTimerId</span><span class="p">);</span>
    <span class="nx">clearTimeout</span><span class="p">(</span><span class="nx">orientationchangeTimerId</span><span class="p">);</span>
    <span class="nx">resizeTimerId</span> <span class="o">=</span> <span class="nx">setTimeout</span><span class="p">(</span><span class="nx">updateTitle</span><span class="p">,</span> <span class="mi">1</span><span class="p">);</span>
<span class="p">});</span></code></pre></figure>

<p>I only set the timeout to 1 millisecond, but this ensure that multiple calls to <code>updateTitle()</code> don’t stack up on each other.</p>

<p>Even simple variable declarations started causing me trouble. Did you notice in my <code>doMobile()</code> code that the value I’m setting “width” to is actually the result of a function call? At first, I just had variables for the original widths of the elements:</p>

<figure class="highlight"><pre><code class="language-js" data-lang="js"><span class="kd">var</span> <span class="nx">titleOriginalWidth</span> <span class="o">=</span> <span class="nx">$</span><span class="p">(</span><span class="dl">'</span><span class="s1">body</span><span class="dl">'</span><span class="p">).</span><span class="nx">width</span><span class="p">();</span>
<span class="kd">var</span> <span class="nx">nbspWidth</span> <span class="o">=</span> <span class="nx">calculateWordWidth</span><span class="p">(</span><span class="dl">"</span><span class="s2">&amp;nbsp;</span><span class="dl">"</span><span class="p">,</span> <span class="p">[</span><span class="dl">"</span><span class="s2">site-title</span><span class="dl">"</span><span class="p">]);</span>
<span class="p">...</span></code></pre></figure>

<p>But this actually caused some problems.</p>

<p>When I move from mobile to tablet to desktop screen sizes, I change the font size on most of the elements on the page to make them fit better. This is a problem for my animation variables however, because if the page is loaded as in desktop width and then resized to a smaller screen size, the original and final widths of the elements are with respect to the original screen size, not the new one.</p>

<p>This was a massive pain, because after resizing the screen a few times, random text elements would be a few pixels to small, and my name would show up as “Da R Schlosse” (which, if pronounced as two words in a pirate accent is actually not all that bad). What makes this worse, is that if I reloaded the page, it would be fixed (because the original and final width variables would be recaclulated.) My solution was to make these variables into functions, so the values would be computed in real time with respect to the window width.</p>

<figure class="highlight"><pre><code class="language-js" data-lang="js"><span class="kd">var</span> <span class="nx">nbspWidth</span> <span class="o">=</span> <span class="kd">function</span><span class="p">()</span> <span class="p">{</span>
    <span class="k">return</span> <span class="nx">calculateWordWidth</span><span class="p">(</span><span class="dl">"</span><span class="s2">&amp;nbsp;</span><span class="dl">"</span><span class="p">,</span> <span class="p">[</span><span class="dl">"</span><span class="s2">site-title</span><span class="dl">"</span><span class="p">]);</span>
<span class="p">},</span>
<span class="nx">titleOriginalWidth</span> <span class="o">=</span> <span class="kd">function</span><span class="p">()</span> <span class="p">{</span>
    <span class="k">return</span> <span class="nx">$</span><span class="p">(</span><span class="dl">"</span><span class="s2">body</span><span class="dl">"</span><span class="p">).</span><span class="nx">width</span><span class="p">();</span>
<span class="p">},</span>
<span class="p">...</span></code></pre></figure>

<h2>You Won’t Believe This Bug</h2>

<p>As a grand finale, I bring to you the most mind-boggling bug I experienced while making my website, and probably is the craziest bug I’ve ever had the pleasure of fixing. I’ll start with the symptoms:</p>

<p>I would load the front page of my website, and everything looks good. I click the pencil icon, navigating to the blog page, and everything looks good. Then, I reload the page and my name gets cut off (the return of “Da R Schlosse”). I inspected element, and I saw that the <code>&lt;span&gt;</code>s that wrap the lowercase parts of my name were a few pixels too small. Very weird. I need to specifically define the width of these elements, so that I can animate them later, and now apparently when I refresh the page they are sized differently.</p>

<p>Recall that my method for calculating the width of arbitrary text in JavaScript is the <code>calculateWordWidth()</code> function, which creates an invisible element on the page, applies classes that you pass it to the element, puts the string you want the width of into the element, finds it’s width, and deletes the element. To figure out why this wasn’t working on refresh, I removed the line of code that removes the element from the document, and used the chrome inspector to make these elements visible (they were a bunch of <code>&lt;div&gt;</code>s at the bottom of the page).</p>

<p>I was expecting one of them to be improperly sized, but I found that they were all correct. I then used the JavaScript console to rerun the <code>calculateWordWidth()</code> function again, and saw it happen live. Everything worked as expected, and my name was not cut off. This was infuriating. Whatever was causing the <code>&lt;span&gt;</code>s around my name to be mis-sized was also covering its own tracks!</p>

<p>So what really changes when you reload a web page? Well, many smart browsers (including all three of the desktop browsers I was experiencing this problem in) cache static content like JavaScript and CSS if they determines that nothing has changed in these files between reloads. The problem I was having was that while my JavaScript was being cached on reload (I used the “Network” tab to confirm that this resource was being 304'd), the Cabin font that I request from Google Fonts was not. The result was that my JavaScript was being executed before all the CSS files had loaded on the page, and therefore the invisible <code>&lt;div&gt;</code> I was creating had the fallback font, which has a different character width. By the time I could inspect the <code>&lt;div&gt;</code>, the font had loaded however, so it appeared to be the right size.</p>

<p>So how do I fix this bug? Closer inspection of the <code><a href="http://api.jquery.com/ready/">Document.ready()</a></code> function. Almost every JavaScript document wraps all functions and commands in a function that ensures that the code inside is only run once the page has loaded:</p>

<figure class="highlight"><pre><code class="language-js" data-lang="js"><span class="nx">$</span><span class="p">(</span> <span class="nb">document</span> <span class="p">).</span><span class="nx">ready</span><span class="p">(</span><span class="kd">function</span><span class="p">()</span> <span class="p">{</span>
    <span class="c1">// Functions and commands go here</span>
<span class="p">});</span></code></pre></figure>

<p>The problem with this is that this doesn’t wait for CSS and images to load, and so my font was not yet loaded. I discovered that there was another function similar to <code>.ready()</code> that would wait for all assets to be loaded, and I replaced <code>.ready()</code> with that:</p>

<figure class="highlight"><pre><code class="language-js" data-lang="js"><span class="nx">$</span><span class="p">(</span><span class="nb">window</span><span class="p">).</span><span class="nx">bind</span><span class="p">(</span><span class="dl">"</span><span class="s2">load</span><span class="dl">"</span><span class="p">,</span> <span class="kd">function</span><span class="p">()</span> <span class="p">{</span>
  <span class="c1">// CSS and images will be loaded.</span>
<span class="p">});</span></code></pre></figure>

<p>And it worked! It might have taken me hours and hours to finally figure it out, but I fixed it, and as result I don’t have any problems, no matter how many times I reload the page.</p>

<p>You might think that I’m a little crazy for investing this much energy into what could have been a really simple website, and on some levels you might be right. Personal pages are meant to be simple, and there are a lot of tools to make a simple, attractive web page. But because I didn’t have any references for how to implement some of the visual tricks that I did, I found myself thinking about the knitty gritty of web development in new ways. I think that it’s an important learning process. Plus, where’s the fun in having a WordPress?</p>
</div>
