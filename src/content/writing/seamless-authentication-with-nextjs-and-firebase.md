---
hero_style: normal
title: Seamless Authentication with Next.js and Firebase Auth
date: 2020-12-24
hero_image: writing/bulletproof-authentication-with-nextjs-and-firebase.png
featured_image: writing/bulletproof-authentication-with-nextjs-and-firebase.png
description: When I started working on Ambrook, adopting Next.js was a clear choice. I liked that it flexibly combines statically generated (SSG) pages (like blog posts, marketing sites), with server-side rendered (SSR) pages (like our app and account pages), and merges it all together with a smart client-side navigation scheme.
format: html
---

<p>When I started working on <a href="/teams/ambrook">Ambrook</a>, adopting <a href="https://nextjs.org/">Next.js</a> was a clear choice. I liked that it flexibly combines statically generated (SSG) pages (like blog posts, marketing sites), with server-side rendered (SSR) pages (like our app and account pages), and merges it all together with a smart client-side navigation scheme.</p>

<p><a href="https://firebase.google.com/docs/auth">Firebase Authentication</a> has been my go-to authentication choice for years. It handles all of the complexities of managing multiple authentication methods (password, Facebook, Google, phone number, magic link) into a single account system.</p>

<p>In using both, I hoped to create a best-in-class user experience. Here's what I wanted:</p>

<ul>
  <li>Server-side rendered private pages that load the user's data without lots of spinners.</li>
  <li>Statically generated public pages, that show the same content for all users.</li>
  <li>Anonymous authentication that lets users start to input their information and use our app before being asked to make an account.</li>
  <li>Server-side redirects for users that load a private page without being logged in.</li>
  <li>Client-side redirects for users that click an onsite link to a private page without being logged in.</li>
</ul>

<p>Furthermore, I had some developer experience requirements:</p>

<ul>
  <li>Make it easy to introduce new pages and API routes that are auth-guarded.</li>
  <li>Reduce the likelihood that private pages are accidentally exposed.</li>
</ul>

<p>While the basic integration was straightforward, the combination of these two tools created a fair number of cases to consider. Next.js lets users access pages by client side navigation and server side navigation. Firebase Authentication issues ID tokens that only last for an hour, after which they need to be refreshed using the client-side SDKs.</p>

<h3>Authentication and SSR</h3>

<p>Authenticating pages accessed via client side navigation is easy – the Firebase SDK will log users in automatically if they have an account, and private pages can check the <code>currentUser</code>. But for the initial HTTP request, we'll need to use a cookie to store the user's <a href="https://firebase.google.com/docs/auth/admin/verify-id-tokens">ID token</a> to be verified on the server. Here's how it works:</p>

<ol>
  <li>
    <p>We sign in the user using the Javascript SDK:</p>
<figure class="highlight"><pre><code class="language-tsx" data-lang="tsx"><span class="kd">const</span> <span class="p">{</span> <span class="nx">user</span> <span class="p">}</span> <span class="o">=</span> <span class="k">await</span> <span class="nx">auth</span><span class="p">().</span><span class="nx">signInWithCredential</span><span class="p">(</span><span class="nx">cred</span><span class="p">);</span></code></pre></figure>
  </li>
  <li>
    <p>On the client, we generate an ID token and write it to the user's cookies.</p>
<figure class="highlight"><pre><code class="language-tsx" data-lang="tsx"><span class="k">import</span> <span class="nx">cookie</span> <span class="k">from</span> <span class="dl">'</span><span class="s1">js-cookie</span><span class="dl">'</span><span class="p">;</span>

<span class="k">export</span> <span class="kd">const</span> <span class="nx">persistUserCredential</span> <span class="o">=</span> <span class="p">(</span><span class="nx">user</span><span class="p">:</span> <span class="nx">firebase</span><span class="p">.</span><span class="nx">User</span><span class="p">)</span> <span class="o">=&gt;</span> <span class="p">{</span>
  <span class="kd">const</span> <span class="nx">token</span> <span class="o">=</span> <span class="k">await</span> <span class="nx">user</span><span class="p">.</span><span class="nx">getIdToken</span><span class="p">();</span>
  <span class="nx">cookie</span><span class="p">.</span><span class="kd">set</span><span class="p">(</span><span class="dl">'</span><span class="s1">token</span><span class="dl">'</span><span class="p">,</span> <span class="nx">token</span><span class="p">,</span> <span class="p">{</span>
    <span class="na">expires</span><span class="p">:</span> <span class="mi">1</span><span class="p">,</span>
    <span class="na">path</span><span class="p">:</span> <span class="dl">'</span><span class="s1">/</span><span class="dl">'</span><span class="p">,</span>
  <span class="p">});</span>
<span class="p">}</span></code></pre></figure>
  </li>
  <li>
    <p>When the user next requests an SSR-powered page, the cookies are passed along in the request headers. We can then verify the ID token to validate a user's identity.</p>
<figure class="highlight"><pre><code class="language-tsx" data-lang="tsx"><span class="c1">// Some code is missing here, I'll go into more detail later.</span>
<span class="kd">const</span> <span class="nx">token</span> <span class="o">=</span> <span class="nx">getCookie</span><span class="p">(</span><span class="dl">'</span><span class="s1">token</span><span class="dl">'</span><span class="p">,</span> <span class="nx">ctx</span><span class="p">.</span><span class="nx">req</span><span class="p">.</span><span class="nx">headers</span><span class="p">);</span>
<span class="kd">const</span> <span class="p">{</span> <span class="nx">uid</span><span class="p">,</span> <span class="nx">email</span> <span class="p">}</span> <span class="o">=</span> <span class="k">await</span> <span class="nx">verifyIdToken</span><span class="p">(</span><span class="nx">token</span><span class="p">);</span></code></pre></figure>
  </li>
</ol>

<h3>Anonymous Authentication</h3>

<p>We want users to be able to start using our app without making an account, and connect their anonymous profile to a full account later if they wish. To do this, we're using Firebase's <a href="https://firebase.google.com/docs/auth/web/anonymous-auth">Anonymous Authentication</a>. To integrate this into Next.js, we modify our custom <code>_app.tsx</code>. Here's how it works: </p>
<ol>
  <li>Every time a page renders on the client, our <code>_app.tsx</code>'s render function will run. We use the <code>useEffect</code> hook to run our setup code on the first render only.</li>
  <li>We set up a listener to changes in the Firebase Authentication state using <code>firebase.auth.onAuthStateChanged</code>, which takes a callback that contains the current user. It runs first with <code>null</code>, and then once Firebase has loaded the logged in user from the local session.</li>
  <li>We either persist the user's credentials to the cookie, if they're logged in, or log them in anonymously if they are not.</li>
</ol>

<figure class="highlight"><pre><code class="language-tsx" data-lang="tsx"><span class="c1">// pages/_app.tsx</span>
<span class="k">import</span> <span class="p">{</span> <span class="nx">AppProps</span> <span class="p">}</span> <span class="k">from</span> <span class="dl">'</span><span class="s1">next/app</span><span class="dl">'</span><span class="p">;</span>
<span class="k">import</span> <span class="nx">React</span><span class="p">,</span> <span class="p">{</span> <span class="nx">FC</span><span class="p">,</span> <span class="nx">useEffect</span> <span class="p">}</span> <span class="k">from</span> <span class="dl">'</span><span class="s1">react</span><span class="dl">'</span><span class="p">;</span>
<span class="k">import</span> <span class="nx">firebase</span> <span class="k">from</span> <span class="dl">'</span><span class="s1">firebase/app</span><span class="dl">'</span><span class="p">;</span>
<span class="k">import</span> <span class="nx">persistUserCredential</span> <span class="k">from</span> <span class="dl">'</span><span class="s1">utils/auth/persistUserCredential</span><span class="dl">'</span><span class="p">;</span>

<span class="kd">const</span> <span class="nx">MyApp</span><span class="p">:</span> <span class="nx">FC</span><span class="o">&lt;</span><span class="nx">AppProps</span><span class="o">&gt;</span> <span class="o">=</span> <span class="p">({</span> <span class="nx">Component</span><span class="p">,</span> <span class="nx">pageProps</span> <span class="p">}:</span> <span class="nx">AppProps</span><span class="p">):</span> <span class="nx">JSX</span><span class="p">.</span><span class="nx">Element</span> <span class="o">=&gt;</span> <span class="p">{</span>

  <span class="c1">// ...</span>

  <span class="nx">useEffect</span><span class="p">(()</span> <span class="o">=&gt;</span> <span class="p">{</span>
    <span class="k">return</span> <span class="nx">firebase</span><span class="p">.</span><span class="nx">auth</span><span class="p">().</span><span class="nx">onAuthStateChanged</span><span class="p">((</span><span class="nx">user</span><span class="p">)</span> <span class="o">=&gt;</span> <span class="p">{</span>
      <span class="k">if</span> <span class="p">(</span><span class="nx">user</span><span class="p">)</span> <span class="p">{</span>
        <span class="c1">// If the user just signed in, we call the code to create the cookie.</span>
        <span class="nx">persistUserCredential</span><span class="p">(</span><span class="nx">user</span><span class="p">);</span>
      <span class="p">}</span> <span class="k">else</span> <span class="p">{</span>
        <span class="nx">firebase</span><span class="p">.</span><span class="nx">auth</span><span class="p">()</span>
          <span class="p">.</span><span class="nx">signInAnonymously</span><span class="p">()</span>
          <span class="p">.</span><span class="k">catch</span><span class="p">(</span><span class="kd">function</span> <span class="p">(</span><span class="nx">error</span><span class="p">)</span> <span class="p">{</span>
            <span class="c1">// Handle Errors here.</span>
          <span class="p">});</span>
      <span class="p">}</span>
    <span class="p">});</span>
  <span class="p">},</span> <span class="p">[]);</span>

  <span class="c1">// ...</span>

  <span class="k">return</span> <span class="p">(&lt;</span><span class="nc">Component</span> <span class="si">{</span><span class="p">...</span><span class="nx">pageProps</span><span class="si">}</span> <span class="p">/&gt;);</span>
<span class="p">};</span>

<span class="k">export</span> <span class="k">default</span> <span class="nx">MyApp</span><span class="p">;</span></code></pre></figure>

<p>Next, we'll set up the code that verifies token on the server.</p>

<h3>Handling redirects</h3>

<p>It's important that users get redirected to the login page if they're logged out but trying to access a private resource, no matter if they navigate on the client or directly to a private URL. I use the <code>redirect</code> feature <a href="https://nextjs.org/blog/next-10#redirect-and-notfound-support-for-getstaticprops--getserversideprops">introduced in Next.js 10</a>, which allows <code>GetServerSideProps</code> to return a redirect object that will be executed on the client or server, depending on the user's context.</p>

<aside>
  <p>Initially, I was able to make all of this work using Next.js's <code>GetInitialProps</code>, which runs when a page is first loaded, on the client on client-side navigation, and on the server on server-side navigation. This method is deprecated in favor of <code>GetServerSideProps</code> however, and not recommended. Read more about <a href="https://nextjs.org/docs/basic-features/data-fetching">data fetching in Next.js</a> and <a href="https://nextjs.org/docs/api-reference/data-fetching/getInitialProps"><code>getInitialProps</code></a>.</p>
</aside>

<p>I wrote a wrapper function, <code>withPrivateServerSideProps</code> that wraps a page's <code>GetServerSideProps</code> function:</p>

<figure class="highlight"><pre><code class="language-ts" data-lang="ts"><span class="c1">// withPrivateServerSideProps.ts</span>
<span class="k">import</span> <span class="p">{</span> <span class="nx">GetServerSideProps</span> <span class="p">}</span> <span class="k">from</span> <span class="dl">'</span><span class="s1">next</span><span class="dl">'</span><span class="p">;</span>
<span class="k">import</span> <span class="nx">isAuthenticated</span> <span class="k">from</span> <span class="dl">'</span><span class="s1">utils/auth/isAuthenticated</span><span class="dl">'</span><span class="p">;</span>

<span class="cm">/**
 * This function wraps a page's GetServerSideProps function. It passes the
 * `redirect` object if the user needs to authenticate, and calls the wrapped
 * function otherwise.
 */</span>
<span class="k">export</span> <span class="k">default</span> <span class="kd">function</span> <span class="nx">withPrivateServerSideProps</span><span class="o">&lt;</span><span class="nx">P</span><span class="o">&gt;</span><span class="p">(</span>
  <span class="nx">getServerSidePropsFunc</span><span class="p">?:</span> <span class="nx">GetServerSideProps</span><span class="p">,</span>
<span class="p">):</span> <span class="nx">GetServerSideProps</span> <span class="p">{</span>
  <span class="kd">const</span> <span class="nx">withPrivateSSP</span><span class="p">:</span> <span class="nx">GetServerSideProps</span> <span class="o">=</span> <span class="k">async</span> <span class="p">(</span><span class="nx">ctx</span><span class="p">)</span> <span class="o">=&gt;</span> <span class="p">{</span>
    <span class="kd">const</span> <span class="nx">_isAuthenticated</span> <span class="o">=</span> <span class="k">await</span> <span class="nx">isAuthenticated</span><span class="p">(</span><span class="nx">ctx</span><span class="p">);</span>

    <span class="c1">// If not authenticated, we return a redirect object that instructs</span>
    <span class="c1">// Next.js to redirect to our login page.</span>
    <span class="k">if</span> <span class="p">(</span><span class="o">!</span><span class="nx">_isAuthenticated</span><span class="p">)</span> <span class="p">{</span>
      <span class="k">return</span> <span class="p">{</span>
        <span class="na">redirect</span><span class="p">:</span> <span class="p">{</span>
          <span class="na">destination</span><span class="p">:</span> <span class="s2">`/login?redirectTo=</span><span class="p">${</span><span class="nx">ctx</span><span class="p">.</span><span class="nx">resolvedUrl</span><span class="p">}</span><span class="s2">`</span><span class="p">,</span>
          <span class="na">permanent</span><span class="p">:</span> <span class="kc">false</span><span class="p">,</span>
        <span class="p">},</span>
      <span class="p">};</span>
    <span class="p">}</span>

    <span class="k">if</span> <span class="p">(</span><span class="nx">getServerSidePropsFunc</span><span class="p">)</span> <span class="p">{</span>
      <span class="k">return</span> <span class="k">await</span> <span class="nx">getServerSidePropsFunc</span><span class="p">(</span><span class="nx">ctx</span><span class="p">);</span>
    <span class="p">}</span>
    <span class="k">return</span> <span class="p">{</span> <span class="na">props</span><span class="p">:</span> <span class="p">{}</span> <span class="p">};</span>
  <span class="p">};</span>

  <span class="k">return</span> <span class="nx">withPrivateSSP</span><span class="p">;</span>
<span class="p">}</span></code></pre></figure>

<p>This code uses a helper function, <code>isAuthenticated</code>, to determine if the user is authenticated. It uses the Firebase Admin SDK's <code>verifyIdToken</code> function to validate the token and look up the user's basic details.</p>

<figure class="highlight"><pre><code class="language-ts" data-lang="ts"><span class="c1">// utils/auth/isAuthenticated.ts</span>
<span class="k">import</span> <span class="p">{</span> <span class="nx">GetServerSidePropsContext</span> <span class="p">}</span> <span class="k">from</span> <span class="dl">'</span><span class="s1">next</span><span class="dl">'</span><span class="p">;</span>
<span class="k">import</span> <span class="p">{</span> <span class="nx">getCookie</span> <span class="p">}</span> <span class="k">from</span> <span class="dl">'</span><span class="s1">utils/auth/cookies</span><span class="dl">'</span><span class="p">;</span>

<span class="k">export</span> <span class="k">default</span> <span class="k">async</span> <span class="kd">function</span> <span class="nx">isAuthenticated</span><span class="p">(</span>
  <span class="nx">ctx</span><span class="p">:</span> <span class="nx">GetServerSidePropsContext</span>
<span class="p">):</span> <span class="nb">Promise</span><span class="o">&lt;</span><span class="nx">boolean</span><span class="o">&gt;</span> <span class="p">{</span>
  <span class="kd">const</span> <span class="nx">token</span> <span class="o">=</span> <span class="nx">getCookie</span><span class="p">(</span><span class="dl">'</span><span class="s1">token</span><span class="dl">'</span><span class="p">,</span> <span class="nx">ctx</span><span class="p">.</span><span class="nx">req</span><span class="p">.</span><span class="nx">headers</span><span class="p">);</span>

  <span class="k">if</span> <span class="p">(</span><span class="nx">token</span><span class="p">)</span> <span class="p">{</span>
    <span class="kd">const</span> <span class="p">{</span> <span class="nx">uid</span><span class="p">,</span> <span class="nx">email</span> <span class="p">}</span> <span class="o">=</span> <span class="k">await</span> <span class="nx">verifyIdToken</span><span class="p">(</span><span class="nx">token</span><span class="p">);</span>
    <span class="c1">// An anonymous user may have a UID, but authenticated users must have an</span>
    <span class="c1">// account (an email address).</span>
    <span class="k">return</span> <span class="o">!!</span><span class="nx">email</span><span class="p">;</span>
  <span class="p">}</span>

  <span class="k">return</span> <span class="kc">false</span><span class="p">;</span>
<span class="p">}</span></code></pre></figure>

<p>Here, the <code>getCookie</code> function is parsing the <code>cookie</code> header, and either returning the <code>token</code> key or <code>undefined</code>.</p>

<p>This makes for a very simple integration into a private page, like <code>/account</code>:</p>

<figure class="highlight"><pre><code class="language-tsx" data-lang="tsx"><span class="c1">// pages/account.tsx</span>
<span class="k">import</span> <span class="nx">withPrivateServerSideProps</span> <span class="k">from</span> <span class="dl">'</span><span class="s1">hocs/withPrivateServerSideProps</span><span class="dl">'</span><span class="p">;</span>
<span class="k">import</span> <span class="nx">React</span> <span class="k">from</span> <span class="dl">'</span><span class="s1">react</span><span class="dl">'</span><span class="p">;</span>
<span class="k">import</span> <span class="p">{</span> <span class="nx">getAccountDetails</span> <span class="p">}</span> <span class="k">from</span> <span class="dl">'</span><span class="s1">lib/account</span><span class="dl">'</span>
<span class="k">import</span> <span class="nx">Account</span><span class="p">,</span> <span class="p">{</span> <span class="nx">AccountProps</span> <span class="p">}</span> <span class="k">from</span> <span class="dl">'</span><span class="s1">screens/Account/Account</span><span class="dl">'</span><span class="p">;</span>

<span class="kd">const</span> <span class="nx">AccountPage</span> <span class="o">=</span> <span class="p">(</span><span class="nx">props</span><span class="p">:</span> <span class="nx">AccountProps</span><span class="p">):</span> <span class="nx">JSX</span><span class="p">.</span><span class="nx">Element</span> <span class="o">=&gt;</span> <span class="p">{</span>
  <span class="k">return</span> <span class="p">(</span>
    <span class="p">&lt;</span><span class="nc">Account</span> <span class="si">{</span><span class="p">...</span><span class="nx">props</span><span class="si">}</span> <span class="p">/&gt;</span>
  <span class="p">);</span>
<span class="p">};</span>

<span class="k">export</span> <span class="kd">const</span> <span class="nx">getServerSideProps</span> <span class="o">=</span> <span class="nx">withPrivateServerSideProps</span><span class="p">(</span>
  <span class="k">async</span> <span class="p">(</span><span class="nx">ctx</span><span class="p">)</span> <span class="o">=&gt;</span> <span class="p">{</span>
    <span class="k">try</span> <span class="p">{</span>
      <span class="kd">const</span> <span class="nx">accountDetails</span> <span class="o">=</span> <span class="k">await</span> <span class="nx">getAccountDetails</span><span class="p">();</span>
      <span class="k">return</span> <span class="p">{</span> <span class="na">props</span><span class="p">:</span> <span class="nx">accountDetails</span> <span class="p">};</span>
    <span class="p">}</span> <span class="k">catch</span> <span class="p">(</span><span class="nx">error</span><span class="p">)</span> <span class="p">{</span>
      <span class="k">return</span> <span class="p">{</span> <span class="na">props</span><span class="p">:</span> <span class="p">{}</span> <span class="p">};</span>
    <span class="p">}</span>
  <span class="p">},</span>
<span class="p">);</span>

<span class="k">export</span> <span class="k">default</span> <span class="nx">AccountPage</span><span class="p">;</span></code></pre></figure>

<h3>Handling expired tokens</h3>

<p>Firebase's ID tokens expire after about an hour, so it's likely that users that request a page will need to refresh their token in order to be authenticated. If this is the case, we redirect to the <code>/login</code> page, just like if they were logged out. However, in this case, we detect the presence of an existing token and attempt to refresh it. Here, we use <code>firebase.auth().onIdTokenChanged</code>, which detects not just changes in the user's logged in status, but also when their ID token is refreshed automatically by Firebase. On the login page, we detect this state, persist their new ID token to the cookie, and redirect them to where they where going.</p>

<figure class="highlight"><pre><code class="language-tsx" data-lang="tsx"><span class="c1">// pages/login.tsx</span>
<span class="k">import</span> <span class="nx">firebase</span> <span class="k">from</span> <span class="dl">'</span><span class="s1">firebase/app</span><span class="dl">'</span><span class="p">;</span>
<span class="k">import</span> <span class="p">{</span> <span class="nx">useRouter</span> <span class="p">}</span> <span class="k">from</span> <span class="dl">'</span><span class="s1">next/router</span><span class="dl">'</span><span class="p">;</span>
<span class="k">import</span> <span class="nx">persistUserCredential</span> <span class="k">from</span> <span class="dl">'</span><span class="s1">utils/auth/persistUserCredential</span><span class="dl">'</span><span class="p">;</span>
<span class="k">import</span> <span class="p">{</span> <span class="nx">useEffect</span> <span class="p">}</span> <span class="k">from</span> <span class="dl">'</span><span class="s1">react</span><span class="dl">'</span>

<span class="kd">const</span> <span class="nx">LoginPage</span> <span class="o">=</span> <span class="p">({</span>
  <span class="nx">redirectUrl</span>
<span class="p">}:</span> <span class="p">{</span><span class="nl">redirectUrl</span><span class="p">:</span> <span class="kr">string</span><span class="p">}):</span> <span class="nx">JSX</span><span class="p">.</span><span class="nx">Element</span> <span class="o">=&gt;</span> <span class="p">{</span>
  <span class="kd">const</span> <span class="nx">router</span> <span class="o">=</span> <span class="nx">useRouter</span><span class="p">();</span>

  <span class="c1">// ...</span>

  <span class="nx">useEffect</span><span class="p">(()</span> <span class="o">=&gt;</span> <span class="p">{</span>
    <span class="k">return</span> <span class="nx">firebase</span><span class="p">.</span><span class="nx">auth</span><span class="p">().</span><span class="nx">onIdTokenChanged</span><span class="p">((</span><span class="nx">user</span><span class="p">)</span> <span class="o">=&gt;</span> <span class="p">{</span>
      <span class="k">if</span> <span class="p">(</span><span class="nx">user</span> <span class="o">&amp;&amp;</span> <span class="o">!</span><span class="nx">user</span><span class="p">.</span><span class="nx">isAnonymous</span><span class="p">)</span> <span class="p">{</span>
        <span class="nx">persistUserCredential</span><span class="p">(</span><span class="nx">user</span><span class="p">).</span><span class="nx">then</span><span class="p">(()</span> <span class="o">=&gt;</span> <span class="p">{</span>
          <span class="nx">router</span><span class="p">.</span><span class="nx">push</span><span class="p">(</span><span class="nx">redirectUrl</span><span class="p">);</span>
        <span class="p">});</span>
      <span class="p">}</span>
    <span class="p">});</span>
  <span class="p">},</span> <span class="p">[</span><span class="nx">redirectUrl</span><span class="p">,</span> <span class="nx">router</span><span class="p">]);</span>

  <span class="k">return</span> <span class="p">(</span>
    <span class="cm">/* login page content */</span>
  <span class="p">)</span>
<span class="p">};</span>

<span class="k">export</span> <span class="k">default</span> <span class="nx">LoginPage</span><span class="p">;</span></code></pre></figure>

<h3>Lots of cases to handle!</h3>

<p>Between client-side and server side navigation, private and public pages, and the user's authentication state (logged out, logged in, expired token), there are a lot of cases to handle. But by carefully managing and correctly passing around the ID token, we can allow Next.js to authenticate a user from their ID token in whatever context we find them.</p>

<p>There were a couple of features we added that I didn't include here, but they all follow from the structure outlined above. Asynchronous API requests using <code>fetch()</code> do not pass cookies by default, so I had to write a wrapper that includes the ID token in requests to my API routes. Also, we ended up building out "account-enhanced" pages that load basic content for logged out users and more content for logged in users. These pages follow the more traditional SPA model: Load the page and show a spinner, request the authentication state asynchronously, and then load the logged-in content (or not). We also use Redux in our app, but I removed that code from the samples above for clarity.</p>

<p>Hopefully this guide is helpful for your next project! If you have any questions, feel free to reach out to me <a href="https://twitter.com/danrschlosser">on Twitter</a>.</p>
