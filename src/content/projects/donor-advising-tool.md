---
hero_style: none
cta: Check it out
link: https://thenext50.us/advising
title: The Next 50 Donor Advising Tool
date: 2020-03-03
featured_image: projects/advising-cover.png
description: "Over the past few months, I've been working on the first version of a donor advising tool for the masses, working with the team at The Next 50. The idea is simple: most people want to donate to progressive causes and candidates, but don't know where to best spend their money. We set out to solve this problem by creating a database of causes and candidates with all of the metadata needed to make personalized recommendations and building a webapp that lets users navigate the list by answering a few multiple-choice questions."
format: html
---

<p>Over the past few months, I've been working on the first version of a <a href="https://thenext50.us/advising">donor advising tool for the masses</a>, working with the team at <a href="https://thenext50.us">The Next 50</a>. The idea is simple: most people want to donate to progressive causes and candidates, but don't know where to best spend their money. We set out to solve this problem by creating a database of causes and candidates with all of the metadata needed to make personalized recommendations and building a webapp that lets users navigate the list by answering a few multiple-choice questions.</p>



<figure class="progressive-image with-viewer"
        data-small="/img/res/400/projects/advising-issues.png"
        data-medium="/img/res/800/projects/advising-issues.png"
        data-large="/img/res/1600/projects/advising-issues.png"
        data-raw="/img/res/raw/projects/advising-issues.png"
        data-alt="Advising issues"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 58.99705014749262%"></div>
    <img class="thumbnail"
        alt="Advising issues"
        src="/img/res/20/projects/advising-issues.png"alt="">



</figure>



<p>In the first version, we ask visitors just four questions:</p>

<ol>
    <li>Are there any issues that are especially important to you?</li>
    <li>Are there any constituencies that are especially important to you?</li>
    <li>Are any of the following states or territories important to you?</li>
    <li>Where would you most like to contribute?</li>
</ol>

<p>With this information in hand, we rank and suggest six candidates and organizations that best match the user's donation preferences. For each suggestion, we share background context on who they are and what they work towards, endorsements they've received, and what criteria we used to suggest the match.</p>



<figure class="progressive-image with-viewer"
        data-small="/img/res/400/projects/advising-results.png"
        data-medium="/img/res/800/projects/advising-results.png"
        data-large="/img/res/1600/projects/advising-results.png"
        data-raw="/img/res/raw/projects/advising-results.png"
        data-alt="Advising results"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 58.99705014749262%"></div>
    <img class="thumbnail"
        alt="Advising results"
        src="/img/res/20/projects/advising-results.png"alt="">



</figure>



<p>There were some tricky UX issues to tackle in the project. For example, multi-selecting states of interest from a dropdown is tedious. To make the 80% case easier, we added quick-select suggestions for 2020 swing states and southern border states.</p>

</section>
<div class="image-set">
    <div class="large">


<figure class="progressive-image with-viewer"
        data-small="/img/res/400/projects/advising-states-empty.png"
        data-medium="/img/res/800/projects/advising-states-empty.png"
        data-large="/img/res/1600/projects/advising-states-empty.png"
        data-raw="/img/res/raw/projects/advising-states-empty.png"
        data-alt="Advising states empty"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 58.99705014749262%"></div>
    <img class="thumbnail"
        alt="Advising states empty"
        src="/img/res/20/projects/advising-states-empty.png"alt="">



</figure>




<figure class="progressive-image with-viewer"
        data-small="/img/res/400/projects/advising-states-filled.png"
        data-medium="/img/res/800/projects/advising-states-filled.png"
        data-large="/img/res/1600/projects/advising-states-filled.png"
        data-raw="/img/res/raw/projects/advising-states-filled.png"
        data-alt="Advising states filled"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 58.99705014749262%"></div>
    <img class="thumbnail"
        alt="Advising states filled"
        src="/img/res/20/projects/advising-states-filled.png"alt="">



</figure>


    </div>
</div>
<h5>Selecting from a dropdown is boring. Quick-selecting 13 options at once is fun!</h5>
<section class="text">

<p>This project was a great opportunity to push the limits of the <a href="/projects/google-sheets-firebase-cms/">Google Sheets &amp; Firebase</a> backend that we were using on the rest of our website. The app frontend is built with React and Redux.</p>

<p>The basic dataflow involved using <code>firebaseConnect</code> from <a href="https://react-redux-firebase.com/">react-redux-firebase</a> to pull the full list of candidates and organizations into the React props. Then, after scoring the candidates and organizations (based on the user's questions), they're merged, sorted, and rendered.</p>

<figure class="highlight"><pre><code class="language-jsx" data-lang="jsx"><span class="kd">const</span> <span class="nx">enhance</span> <span class="o">=</span> <span class="nx">compose</span><span class="p">(</span>
  <span class="nx">firebaseConnect</span><span class="p">((</span><span class="nx">props</span><span class="p">)</span> <span class="o">=&gt;</span> <span class="p">[</span>
    <span class="p">{</span> <span class="na">path</span><span class="p">:</span> <span class="dl">'</span><span class="s1">organizations</span><span class="dl">'</span> <span class="p">},</span>
    <span class="p">{</span> <span class="na">path</span><span class="p">:</span> <span class="dl">'</span><span class="s1">candidates</span><span class="dl">'</span> <span class="p">},</span>
  <span class="p">]),</span>
  <span class="nx">connect</span><span class="p">(({</span> <span class="nx">firebase</span> <span class="p">})</span> <span class="o">=&gt;</span> <span class="p">({</span>
    <span class="na">rawOrganizations</span><span class="p">:</span> <span class="nx">firebase</span><span class="p">.</span><span class="nx">data</span><span class="p">[</span><span class="dl">'</span><span class="s1">organizations</span><span class="dl">'</span><span class="p">],</span>
    <span class="na">rawCandidates</span><span class="p">:</span> <span class="nx">firebase</span><span class="p">.</span><span class="nx">data</span><span class="p">[</span><span class="dl">'</span><span class="s1">candidates</span><span class="dl">'</span><span class="p">],</span>
  <span class="p">}))</span>
<span class="p">);</span>

<span class="kd">class</span> <span class="nx">SuggestionList</span> <span class="kd">extends</span> <span class="nx">Component</span> <span class="p">{</span>
  <span class="nx">scoreSuggestions</span><span class="p">(</span><span class="nx">suggestions</span><span class="p">)</span> <span class="p">{</span> <span class="cm">/* ... */</span> <span class="p">}</span>
  <span class="nx">suggestionsSort</span><span class="p">(</span><span class="nx">a</span><span class="p">,</span> <span class="nx">b</span><span class="p">)</span> <span class="p">{</span> <span class="cm">/* ... */</span> <span class="p">}</span>
  <span class="cm">/* ... */</span>
  <span class="nx">render</span><span class="p">()</span> <span class="p">{</span>
    <span class="kd">const</span> <span class="p">{</span> <span class="nx">rawCandidates</span><span class="p">,</span> <span class="nx">rawOrganizations</span> <span class="p">}</span> <span class="o">=</span> <span class="k">this</span><span class="p">.</span><span class="nx">props</span><span class="p">;</span>
    <span class="kd">const</span> <span class="nx">scoredCandidates</span> <span class="o">=</span> <span class="k">this</span><span class="p">.</span><span class="nx">scoreSuggestions</span><span class="p">(</span><span class="nx">rawCandidates</span><span class="p">);</span>
    <span class="kd">const</span> <span class="nx">scoredOrganizations</span> <span class="o">=</span> <span class="k">this</span><span class="p">.</span><span class="nx">scoreSuggestions</span><span class="p">(</span><span class="nx">rawOrganizations</span><span class="p">);</span>
    <span class="kd">const</span> <span class="nx">mixedList</span> <span class="o">=</span> <span class="p">[].</span><span class="nx">concat</span><span class="p">(</span><span class="nx">scoredCandidates</span><span class="p">,</span> <span class="nx">scoredOrganizations</span><span class="p">);</span>
    <span class="kd">const</span> <span class="nx">sortedList</span> <span class="o">=</span> <span class="nx">mixedList</span><span class="p">.</span><span class="nx">sort</span><span class="p">(</span><span class="k">this</span><span class="p">.</span><span class="nx">suggestionsSort</span><span class="p">).</span><span class="nx">slice</span><span class="p">(</span><span class="mi">0</span><span class="p">,</span> <span class="mi">6</span><span class="p">);</span>
    <span class="k">return</span> <span class="p">(</span>
      <span class="cm">/* ... */</span>
      <span class="p">{</span><span class="nx">sortedList</span><span class="p">.</span><span class="nx">map</span><span class="p">(({</span><span class="nx">score</span><span class="p">,</span> <span class="nx">suggestion</span><span class="p">})</span> <span class="o">=&gt;</span> <span class="p">{</span>
        <span class="k">if</span> <span class="p">(</span><span class="nx">suggestion</span> <span class="k">instanceof</span> <span class="nx">Candidate</span><span class="p">)</span> <span class="p">{</span>
          <span class="k">return</span> <span class="p">(&lt;</span><span class="nc">CandidateCard</span> <span class="na">candidate</span><span class="p">=</span><span class="si">{</span><span class="nx">suggestion</span><span class="si">}</span><span class="p">/&gt;);</span>
        <span class="p">}</span> <span class="k">else</span> <span class="p">{</span>
          <span class="k">return</span> <span class="p">(&lt;</span><span class="nc">OrganizationCard</span> <span class="na">organization</span><span class="p">=</span><span class="si">{</span><span class="nx">suggestion</span><span class="si">}</span> <span class="p">/&gt;);</span>
        <span class="p">}</span>
      <span class="p">})}</span>
      <span class="cm">/* ... */</span>
    <span class="p">);</span>
  <span class="p">}</span>
<span class="p">}</span>

<span class="k">export</span> <span class="k">default</span> <span class="nx">enhance</span><span class="p">(</span><span class="nx">SuggestionList</span><span class="p">);</span></code></pre></figure>

<p>One of the early features we felt strongly about was the ability to share recommendations to Facebook or Twitter. To make this work, we needed unique URLs for each user's combination of responses. To achieve this I wrote two functions: <code>responsesToQueryString</code> and <code>queryStringToResponses</code>, and then hooked them up to <code>componentWillMount</code> and <code>componentWillUpdate</code> so that the query parameters always match the user's question responses.</p>

<figure class="highlight"><pre><code class="language-js" data-lang="js"><span class="k">import</span> <span class="p">{</span>
  <span class="nx">responsesToQueryString</span><span class="p">,</span>
  <span class="nx">queryStringToResponses</span>
<span class="p">}</span> <span class="k">from</span> <span class="dl">'</span><span class="s1">../utils/QueryStringUtils</span><span class="dl">'</span><span class="p">;</span>

<span class="kd">class</span> <span class="nx">Advising</span> <span class="kd">extends</span> <span class="nx">Component</span> <span class="p">{</span>
  <span class="nx">componentWillMount</span><span class="p">()</span> <span class="p">{</span>
    <span class="kd">const</span> <span class="p">{</span> <span class="nx">history</span><span class="p">,</span> <span class="nx">location</span><span class="p">,</span> <span class="nx">setInitialResponses</span> <span class="p">}</span> <span class="o">=</span> <span class="k">this</span><span class="p">.</span><span class="nx">props</span><span class="p">;</span>
    <span class="kd">const</span> <span class="nx">responses</span> <span class="o">=</span> <span class="nx">queryStringToResponses</span><span class="p">(</span><span class="nx">location</span><span class="p">.</span><span class="nx">search</span><span class="p">)</span>
    <span class="nx">setInitialResponses</span><span class="p">(</span><span class="nx">responses</span><span class="p">);</span>
  <span class="p">}</span>

  <span class="nx">componentDidUpdate</span><span class="p">(</span><span class="nx">prevProps</span><span class="p">)</span> <span class="p">{</span>
    <span class="kd">const</span> <span class="p">{</span> <span class="nx">history</span><span class="p">,</span> <span class="nx">location</span><span class="p">,</span> <span class="nx">responses</span> <span class="p">}</span> <span class="o">=</span> <span class="k">this</span><span class="p">.</span><span class="nx">props</span><span class="p">;</span>
    <span class="kd">const</span> <span class="nx">query</span> <span class="o">=</span> <span class="nx">responsesToQueryString</span><span class="p">(</span><span class="nx">responses</span><span class="p">)</span>
    <span class="k">if</span> <span class="p">(</span><span class="nx">query</span> <span class="o">!==</span> <span class="nx">location</span><span class="p">.</span><span class="nx">search</span><span class="p">.</span><span class="nx">replace</span><span class="p">(</span><span class="sr">/^</span><span class="se">\?</span><span class="sr">/</span><span class="p">,</span><span class="dl">""</span><span class="p">))</span> <span class="p">{</span>
      <span class="nx">history</span><span class="p">.</span><span class="nx">replace</span><span class="p">(</span><span class="s2">`/advising?</span><span class="p">${</span> <span class="nx">query</span> <span class="p">}</span><span class="s2">`</span><span class="p">);</span>
    <span class="p">}</span>
  <span class="p">}</span>
  <span class="cm">/* ... */</span>
<span class="p">}</span></code></pre></figure>

<p>You can see the results in the URL bar below. Clicking the Facebook / Twitter share buttons will share the current URL.</p>



<figure class="progressive-image with-viewer"
        data-small="/img/res/400/projects/advising-results.png"
        data-medium="/img/res/800/projects/advising-results.png"
        data-large="/img/res/1600/projects/advising-results.png"
        data-raw="/img/res/raw/projects/advising-results.png"
        data-alt="Advising results"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 58.99705014749262%"></div>
    <img class="thumbnail"
        alt="Advising results"
        src="/img/res/20/projects/advising-results.png"alt="">



</figure>



<p>As we were doing QA testing before rollout, I pulled up the site on an iPhone X, and noticed a tricky issue. The bottom bar that lets users skip to the recommendations looked fine initally, but looked broken if a user scrolled the page and collapsed the browser navigation. This is because on iOS, the renderable canvas of the browser extends underneath the <a href="https://9to5mac.com/2017/11/10/opinion-home-indicator-essential-iphone-x-interface/">thin black home indicator</a>. Without being able to detect the presence of the browser navigation on these devices, I'd have to pick a padding value that looked good with the navigation collapsed and expanded. Bummer!</p>

<div class="image-set inline tight">
    <div class="large">


<figure class="progressive-image with-viewer"
        data-small="/img/res/400/projects/advising-m-pinned-recs.png"
        data-medium="/img/res/800/projects/advising-m-pinned-recs.png"
        data-large="/img/res/1600/projects/advising-m-pinned-recs.png"
        data-raw="/img/res/raw/projects/advising-m-pinned-recs.png"
        data-alt="Advising m pinned recs"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 201.61290322580646%"></div>
    <img class="thumbnail"
        alt="Advising m pinned recs"
        src="/img/res/20/projects/advising-m-pinned-recs.png"alt="">



</figure>




<figure class="progressive-image with-viewer"
        data-small="/img/res/400/projects/advising-m-pinned-recs-spacing-bad.png"
        data-medium="/img/res/800/projects/advising-m-pinned-recs-spacing-bad.png"
        data-large="/img/res/1600/projects/advising-m-pinned-recs-spacing-bad.png"
        data-raw="/img/res/raw/projects/advising-m-pinned-recs-spacing-bad.png"
        data-alt="Advising m pinned recs spacing bad"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 201.61290322580646%"></div>
    <img class="thumbnail"
        alt="Advising m pinned recs spacing bad"
        src="/img/res/20/projects/advising-m-pinned-recs-spacing-bad.png"alt="">



</figure>


    </div>
</div>

<p>But, in a moment of optimism, I thought, might there be a mechanism in the web platform to automatically adjust for cases like this? In fact, there was! It turns out, there is a CSS function <code>env</code> that can be used to select the size of the non-rectangular area in a screen. Amazing! What I needed here was <code>env(safe-area-inset-bottom)</code>. I applied this code with a fallback:</p>

<figure class="highlight"><pre><code class="language-css" data-lang="css"><span class="nc">.bottom-bar</span> <span class="p">{</span>
    <span class="c">/* ... */</span>
    <span class="nl">padding</span><span class="p">:</span> <span class="m">0.25rem</span> <span class="m">1.5rem</span> <span class="m">0.75rem</span><span class="p">;</span>
    <span class="nl">padding-bottom</span><span class="p">:</span> <span class="n">calc</span><span class="p">(</span><span class="m">0.75rem</span> <span class="err">+</span> <span class="n">env</span><span class="p">(</span><span class="n">safe-area-inset-bottom</span><span class="p">));</span>
<span class="p">}</span></code></pre></figure>

<p>And the results were fantastic! Chrome (or Safari) on iOS adjust the value of this variable depending on the navigation state, making this essentially a one-line fix. What a relief!</p>

<div class="image-set inline tight">
    <div class="large">


<figure class="progressive-image with-viewer"
        data-small="/img/res/400/projects/advising-m-pinned-recs.png"
        data-medium="/img/res/800/projects/advising-m-pinned-recs.png"
        data-large="/img/res/1600/projects/advising-m-pinned-recs.png"
        data-raw="/img/res/raw/projects/advising-m-pinned-recs.png"
        data-alt="Advising m pinned recs"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 201.61290322580646%"></div>
    <img class="thumbnail"
        alt="Advising m pinned recs"
        src="/img/res/20/projects/advising-m-pinned-recs.png"alt="">



</figure>




<figure class="progressive-image with-viewer"
        data-small="/img/res/400/projects/advising-m-pinned-recs-spacing-good.png"
        data-medium="/img/res/800/projects/advising-m-pinned-recs-spacing-good.png"
        data-large="/img/res/1600/projects/advising-m-pinned-recs-spacing-good.png"
        data-raw="/img/res/raw/projects/advising-m-pinned-recs-spacing-good.png"
        data-alt="Advising m pinned recs spacing good"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 201.61290322580646%"></div>
    <img class="thumbnail"
        alt="Advising m pinned recs spacing good"
        src="/img/res/20/projects/advising-m-pinned-recs-spacing-good.png"alt="">



</figure>


    </div>
</div>

<p>I'm really happy with how the tool turned out. With just a few questions, you can get meaningful personalized recommendatios for where would be best to allocate donations to progressive candidate and causes. Give it a try, and if you make a donation, let me know by <a href="https://twitter.com/danrschlosser">tweet</a> or <a href="mailto:dan@schlosser.io">email</a>!</p>
