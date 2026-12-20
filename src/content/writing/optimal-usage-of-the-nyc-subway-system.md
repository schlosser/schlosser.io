---
hero_style: normal
title: Optimal Usage of the NYC Subway System
date: 2020-02-22
hero_image: writing/subway-map-cover.jpg
featured_image: writing/subway-map.png
description: There are many unavoidable mistakes a tourist can make in New York City. Visiting Times Square, walking too slow on the sidewalk, and eating the Nuts 4 Nuts nuts from a street vendor, for example, are intrinsic to any person's first experiences in the city.
format: html
---

<p>There are many unavoidable mistakes a tourist can make in New York City. Visiting Times Square, walking too slow on the sidewalk, and eating the Nuts 4 Nuts nuts from a street vendor, for example, are intrinsic to any person's first experiences in the city. </p>
<p>But not all New York mistakes are inevitable. Un-optimal use of the New York City subway is tragically common and easily preventable. As a public service to all New Yorkers and to help you on your next trip, I’ll offer some tips on how to make so that you can do a little better next time.</p>
<p>If you follow these simple rules, you’ll speed through your next subway session.</p>

<blockquote>
    <p>Warning! The post contains some math equations that may not be suitiable to all readers. Click to hide equations that follow:</p>
    <div class="button no-arrow hide-all">
        <span class="show">Show Math Equations</span>
        <span class="hide">Hide Math Equations</span>
    </div>
    <p class="is-hidden-text">Math hidden</p>
</blockquote>

<h3>Getting an estimate</h3>
<p>You probably saw this coming, but your first step will be to plug your destination into your favorite transit app: <a href="https://www.google.com/maps" target="_blank">Google Maps</a>, <a href="https://transitapp.com/" target="_blank">Transit</a>, <a href="https://new.mta.info/">myMTA</a>, and <a href="https://citymapper.com/?lang=en">Citymapper</a> are all viable options. </p>
<p>But what you might not know is to never put blind trust in an app’s estimate or route preference. Some apps only use the “scheduled” train times (which are made up, to be clear), and others use “live” data from the MTA. While live data is better, you should know that even the live data from the MTA doesn’t necessarily represent the facts on the ground. Even apps like Pigeon that crowdsource delays from other riders can be too little, too late.</p>
<p>Instead of relying on an app, you’ll learn to rely on your instincts. Or in my case, a series of simple equations. Let’s walk through some factors to consider.</p>

<h3>Transfers</h3>
<p>Transfers are treaturous. Every transfer has the possibility of screwing you up somehow. With each transfer you get both a new station to navigate, and another train line whose delays will affect your trip. For this reason, they should not be taken lightly. </p>
<p>An average transfer is worth a five minute difference in transit time estimate, meaning that a route with 2 transfers has to be 10 minutes faster than a direct route to be worth your while.</p>


<blockquote class="scary-math">
    <p class="scary-math-redacted">[ Math redacted ]</p>
    <div class="scary-math-toggle">
        <span class="show">Show Math</span>
        <span class="hide">Hide Math</span>
    </div>
    <div class="math-content">
        <div class="inner">

    <p>Or more simply,</p>
    <p>$$f(L)=e_{app}+5(L-1)$$</p>
    <p>Where...</p>
    <p>$$\begin{align}
           f(L) =& \text{ The actual time in minutes of a route} \\
        e_{app} =& \text{ The estimate your app gave you for the entire trip} \\
              L =& \text{ Number of legs in this route, implies } L-1 \text{ transfers }
    \end{align}$$</p>

        </div>
    </div>
</blockquote>




<h3>Bus or Train?</h3>
<p>NYC Busses are fraught. There are two main types: regular and SBS (Select Bus Service). During the day, SBS busses are consistently at least 3 minutes late and will ride at 75% of their projected speed. At night, they’ll be more late (by at least 5 minutes), but will travel at more or less their projected speed.</p>
<p>Regular busses are way, way worse. Count on them being 5+ minutes late during the day and traveling at ~60% of their projected speed. At night, they’re faster, maybe 80% of their projected speed, but reliably 10-15 minutes late.</p>
<p>In almost all situations, walking is better than taking a non-SBS bus.</p>
<p>Similarly, all train lines are not created equal. Some lines are notorious for being more or less reliable. It’s not an exact science, despite what <a href="https://www.nytimes.com/interactive/2019/06/23/nyregion/which-subway-lines-improved-the-most.html">The New York Times will tell you</a>, but here are some guidelines:</p>
<ul>
    <li><strong>Tier 1:</strong> The <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="1">
        <circle cx="45" cy="45" r="45" style="fill:rgb(238,52,46);"/>
        <path d="M31.084,36.4388L31.084,30.1237C34.0137,29.9935 36.0645,29.7982 37.2363,29.5378C39.1026,29.1254 40.6217,28.3008 41.7936,27.0638C42.5966,26.2174 43.2042,25.089 43.6165,23.6784C43.8553,22.832 43.9746,22.2027 43.9746,21.7904L51.6895,21.7904L51.6895,68.9909L42.1842,68.9909L42.1842,36.4388L31.084,36.4388Z" style="fill:white;fill-rule:nonzero;"/>
    </g>
</svg>
, <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="2">
        <circle cx="45" cy="45" r="45" style="fill:rgb(238,52,46);"/>
        <path d="M30.7259,59.7135C32.0497,56.5668 35.1747,53.2357 40.1009,49.7201C44.3761,46.6602 47.143,44.4683 48.4017,43.1445C50.3331,41.0829 51.2988,38.826 51.2988,36.3737C51.2988,34.3772 50.7454,32.717 49.6387,31.3932C48.5319,30.0694 46.9477,29.4076 44.8861,29.4076C42.0649,29.4076 40.1443,30.4601 39.1243,32.5651C38.5384,33.7804 38.1912,35.7118 38.0827,38.3594L29.0658,38.3594C29.2177,34.3446 29.9447,31.1003 31.2467,28.6263C33.7207,23.9171 38.1152,21.5625 44.4303,21.5625C49.4217,21.5625 53.393,22.946 56.3444,25.7129C59.2958,28.4798 60.7715,32.1419 60.7715,36.6992C60.7715,40.1931 59.7298,43.2964 57.6465,46.0091C56.2793,47.8103 54.0332,49.8177 50.9082,52.0313L47.1973,54.668C44.8752,56.3173 43.2856,57.5109 42.4284,58.2487C41.5712,58.9865 40.8496,59.8438 40.2637,60.8203L60.8691,60.8203L60.8691,68.9909L28.5449,68.9909C28.6317,65.6055 29.3587,62.513 30.7259,59.7135Z" style="fill:white;fill-rule:nonzero;"/>
    </g>
</svg>
, <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="3">
        <circle cx="45" cy="45" r="45" style="fill:rgb(238,52,46);"/>
        <path d="M37.334,54.5052C37.334,56.3932 37.6378,57.9557 38.2454,59.1927C39.3739,61.4714 41.4247,62.6107 44.3978,62.6107C46.2207,62.6107 47.8103,61.9868 49.1667,60.7389C50.523,59.4911 51.2012,57.6953 51.2012,55.3516C51.2012,52.2483 49.9425,50.1758 47.4251,49.1341C45.9928,48.5482 43.7359,48.2552 40.6543,48.2552L40.6543,41.6146C43.6708,41.5712 45.7758,41.2782 46.9694,40.7357C49.031,39.8242 50.0618,37.9796 50.0618,35.2018C50.0618,33.4006 49.5356,31.9358 48.4831,30.8073C47.4306,29.6788 45.9494,29.1146 44.0397,29.1146C41.8479,29.1146 40.2365,29.809 39.2057,31.1979C38.1749,32.5868 37.6812,34.4423 37.7246,36.7643L29.0658,36.7643C29.1526,34.4206 29.554,32.1962 30.2702,30.0911C31.0297,28.2465 32.2233,26.543 33.8509,24.9805C35.0662,23.8737 36.5093,23.0273 38.1803,22.4414C39.8513,21.8555 41.9021,21.5625 44.3327,21.5625C48.8466,21.5625 52.487,22.7289 55.2539,25.0618C58.0208,27.3947 59.4043,30.5252 59.4043,34.4531C59.4043,37.2309 58.5796,39.5747 56.9303,41.4844C55.8887,42.678 54.8036,43.4918 53.6751,43.9258C54.5215,43.9258 55.7368,44.6528 57.321,46.1068C59.6864,48.2986 60.8691,51.2934 60.8691,55.0911C60.8691,59.0842 59.4857,62.5944 56.7188,65.6217C53.9518,68.6491 49.8557,70.1628 44.4303,70.1628C37.7463,70.1628 33.1022,67.9818 30.498,63.6198C29.1309,61.2977 28.3713,58.2595 28.2194,54.5052L37.334,54.5052Z" style="fill:white;fill-rule:nonzero;"/>
    </g>
</svg>
, <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="4">
        <circle cx="45" cy="45" r="45" style="fill:rgb(0,147,59);"/>
        <path d="M61.3249,58.8346L55.9863,58.8346L55.9863,68.9909L46.9043,68.9909L46.9043,58.8346L28.2194,58.8346L28.2194,50.7292L45.5697,22.0833L55.9863,22.0833L55.9863,51.5755L61.3249,51.5755L61.3249,58.8346ZM46.9043,51.5755L46.9043,31.1979L35.0879,51.5755L46.9043,51.5755Z" style="fill:white;fill-rule:nonzero;"/>
    </g>
</svg>
, <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="5">
        <circle cx="45" cy="45" r="45" style="fill:rgb(0,147,59);"/>
        <path d="M37.4642,56.3607C37.8331,58.3789 38.5384,59.936 39.5801,61.0319C40.6217,62.1278 42.1408,62.6758 44.1374,62.6758C46.4377,62.6758 48.1901,61.8674 49.3945,60.2507C50.599,58.6339 51.2012,56.5994 51.2012,54.1471C51.2012,51.7383 50.6369,49.7038 49.5085,48.0436C48.38,46.3835 46.6222,45.5534 44.235,45.5534C43.1066,45.5534 42.13,45.6944 41.3053,45.9766C39.8513,46.4974 38.7554,47.4631 38.0176,48.8737L29.6842,48.4831L33.0046,22.4089L59.0137,22.4089L59.0137,30.2865L39.7103,30.2865L38.0176,40.6055C39.4499,39.6723 40.5675,39.0538 41.3704,38.75C42.7159,38.2509 44.3544,38.0013 46.2858,38.0013C50.1921,38.0013 53.5992,39.3142 56.5072,41.9401C59.4151,44.566 60.8691,48.3854 60.8691,53.3984C60.8691,57.7604 59.4694,61.6558 56.6699,65.0846C53.8704,68.5135 49.6821,70.2279 44.1048,70.2279C39.6126,70.2279 35.9234,69.0234 33.0371,66.6146C30.1508,64.2057 28.5449,60.7878 28.2194,56.3607L37.4642,56.3607Z" style="fill:white;fill-rule:nonzero;"/>
    </g>
</svg>
, <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="7">
        <circle cx="45" cy="45" r="45" style="fill:rgb(185,51,174);"/>
        <path d="M61.6178,29.668C60.2289,31.0352 58.2975,33.4711 55.8236,36.9759C53.3496,40.4807 51.2771,44.0994 49.6061,47.832C48.2823,50.7617 47.0888,54.3424 46.0254,58.5742C44.962,62.806 44.4303,66.2782 44.4303,68.9909L34.7949,68.9909C35.077,60.5273 37.8548,51.7274 43.1283,42.5911C46.5354,36.9271 49.3891,32.9774 51.6895,30.7422L28.1543,30.7422L28.2845,22.4089L61.6178,22.4089L61.6178,29.668Z" style="fill:white;fill-rule:nonzero;"/>
    </g>
</svg>
, <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="C">
        <circle cx="45" cy="45" r="45" style="fill:rgb(40,82,173);"/>
        <path d="M30.6608,26.0221C34.5671,22.0725 39.5367,20.0977 45.5697,20.0977C53.6426,20.0977 59.5454,22.7452 63.278,28.0404C65.3396,31.0135 66.4464,33.9974 66.5983,36.9922L56.5723,36.9922C55.9212,34.6918 55.0857,32.9557 54.0658,31.7839C52.2428,29.7005 49.541,28.6589 45.9603,28.6589C42.3145,28.6589 39.439,30.1291 37.334,33.0697C35.2289,36.0102 34.1764,40.1714 34.1764,45.5534C34.1764,50.9353 35.2886,54.9664 37.513,57.6465C39.7374,60.3266 42.564,61.6667 45.9928,61.6667C49.5085,61.6667 52.1886,60.5165 54.0332,58.2161C55.0532,56.9792 55.8995,55.1237 56.5723,52.6497L66.5007,52.6497C65.6326,57.8798 63.4136,62.1332 59.8438,65.4102C56.2739,68.6871 51.7003,70.3255 46.123,70.3255C39.222,70.3255 33.7967,68.112 29.847,63.6849C25.8974,59.2361 23.9225,53.138 23.9225,45.3906C23.9225,37.0139 26.1686,30.5577 30.6608,26.0221Z" style="fill:white;fill-rule:nonzero;"/>
    </g>
</svg>
, <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="E">
        <circle cx="45" cy="45" r="45" style="fill:rgb(40,82,173);"/>
        <path d="M63.3268,29.5052L37.9362,29.5052L37.9362,39.694L61.2435,39.694L61.2435,48.0273L37.9362,48.0273L37.9362,60.3646L64.4987,60.3646L64.4987,68.9909L28.138,68.9909L28.138,21.0091L63.3268,21.0091L63.3268,29.5052Z" style="fill:white;fill-rule:nonzero;"/>
    </g>
</svg>
, <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="R">
        <circle cx="45" cy="45" r="45" style="fill:rgb(252,204,10);"/>
        <path d="M36.0319,29.3424L36.0319,42.2331L47.3926,42.2331C49.6495,42.2331 51.3422,41.9727 52.4707,41.4518C54.4672,40.5404 55.4655,38.7391 55.4655,36.0482C55.4655,33.1402 54.4998,31.1871 52.5684,30.1888C51.4833,29.6246 49.8557,29.3424 47.6855,29.3424L36.0319,29.3424ZM57.5326,22.2461C59.3446,23.0056 60.88,24.1233 62.1387,25.599C63.1803,26.8142 64.005,28.1597 64.6126,29.6354C65.2203,31.1111 65.5241,32.793 65.5241,34.681C65.5241,36.9596 64.949,39.2003 63.7988,41.403C62.6487,43.6057 60.7498,45.1628 58.1022,46.0742C60.3158,46.964 61.8837,48.2281 62.806,49.8665C63.7283,51.505 64.1895,54.0061 64.1895,57.3698L64.1895,60.5924C64.1895,62.7843 64.2763,64.2708 64.4499,65.0521C64.7103,66.2891 65.3179,67.2005 66.2728,67.7865L66.2728,68.9909L55.2376,68.9909C54.9338,67.9275 54.7168,67.0703 54.5866,66.4193C54.3262,65.0738 54.1851,63.6957 54.1634,62.2852L54.0983,57.8255C54.0549,54.7656 53.4961,52.7257 52.4219,51.7057C51.3477,50.6858 49.3349,50.1758 46.3835,50.1758L36.0319,50.1758L36.0319,68.9909L26.2337,68.9909L26.2337,21.0091L49.7689,21.0091C53.1326,21.0742 55.7205,21.4865 57.5326,22.2461Z" style="fill:black;fill-rule:nonzero;"/>
    </g>
</svg>
, <?xml version="1.0" encoding="UTF-8" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g transform="matrix(1,0,0,1,-5,-5)">
        <g id="W">
            <g transform="matrix(1.02285,0,0,1.02285,-0.474267,-1.17657)">
                <circle cx="49.347" cy="50.033" r="43.995" style="fill:rgb(252,204,10);"/>
            </g>
            <g transform="matrix(1.26802,0,0,1.26802,21.9029,39.5201)">
                <path d="M6.511,-10.655L11.517,11.012L12.596,17.044L13.699,11.14L17.961,-10.655L26.304,-10.655L30.797,11.012L31.952,17.044L33.107,11.243L38.164,-10.655L46.2,-10.655L35.546,27.185L27.998,27.185L23.429,5.056L22.094,-2.261L20.759,5.056L16.19,27.185L8.847,27.185L-1.883,-10.655L6.511,-10.655Z" style="fill:black;fill-rule:nonzero;"/>
            </g>
        </g>
    </g>
</svg>
, and <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="S">
        <circle cx="45" cy="45" r="45" style="fill:rgb(128,129,131);"/>
        <path d="M35.1042,54.1797C35.408,56.3715 36.0048,58.01 36.8945,59.0951C38.5221,61.0699 41.3108,62.0573 45.2604,62.0573C47.6259,62.0573 49.5464,61.7969 51.0221,61.276C53.8216,60.2778 55.2214,58.4223 55.2214,55.7096C55.2214,54.1254 54.5269,52.8993 53.138,52.0313C51.7491,51.1849 49.5681,50.4362 46.5951,49.7852L41.5169,48.6458C36.5256,47.5174 33.0751,46.2912 31.1654,44.9674C27.9319,42.7539 26.3151,39.2925 26.3151,34.5833C26.3151,30.2865 27.8776,26.7166 31.0026,23.8737C34.1276,21.0308 38.7174,19.6094 44.7721,19.6094C49.8286,19.6094 54.1417,20.9494 57.7116,23.6296C61.2815,26.3097 63.1532,30.1997 63.3268,35.2995L53.6914,35.2995C53.5178,32.4132 52.2591,30.3624 49.9154,29.1471C48.3529,28.3442 46.4106,27.9427 44.0885,27.9427C41.5061,27.9427 39.4444,28.4635 37.9036,29.5052C36.3628,30.5469 35.5924,32.0009 35.5924,33.8672C35.5924,35.5816 36.352,36.862 37.8711,37.7083C38.8477,38.2726 40.931,38.9345 44.1211,39.694L52.3893,41.6797C56.0135,42.5477 58.7478,43.7088 60.5924,45.1628C63.457,47.4197 64.8893,50.6858 64.8893,54.9609C64.8893,59.3446 63.2129,62.985 59.86,65.8822C56.5072,68.7793 51.7708,70.2279 45.651,70.2279C39.401,70.2279 34.4857,68.801 30.9049,65.9473C27.3242,63.0935 25.5339,59.171 25.5339,54.1797L35.1042,54.1797Z" style="fill:white;fill-rule:nonzero;"/>
    </g>
</svg>
 are usually reliable, even at night.</li>
    <li><strong>Tier 2:</strong> The <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="6">
        <circle cx="45" cy="45" r="45" style="fill:rgb(0,147,59);"/>
        <path d="M39.9056,60.2669C41.2728,61.8728 43.0089,62.6758 45.1139,62.6758C47.1756,62.6758 48.7977,61.9 49.9805,60.3483C51.1632,58.7967 51.7546,56.7839 51.7546,54.3099C51.7546,51.5538 51.0818,49.4434 49.7363,47.9785C48.3908,46.5137 46.7415,45.7813 44.7884,45.7813C43.2042,45.7813 41.8045,46.2587 40.5892,47.2135C38.7663,48.6241 37.8548,50.9028 37.8548,54.0495C37.8548,56.5885 38.5384,58.661 39.9056,60.2669ZM50.9082,33.6719C50.9082,32.9123 50.6152,32.0768 50.0293,31.1654C49.031,29.6897 47.5228,28.9518 45.5046,28.9518C42.4881,28.9518 40.3396,30.6445 39.0592,34.0299C38.3648,35.8963 37.8874,38.6523 37.627,42.2982C38.7771,40.931 40.1118,39.9327 41.6309,39.3034C43.15,38.674 44.8861,38.3594 46.8392,38.3594C51.0276,38.3594 54.4618,39.7808 57.1419,42.6237C59.822,45.4666 61.1621,49.1016 61.1621,53.5286C61.1621,57.934 59.8492,61.8186 57.2233,65.1823C54.5974,68.546 50.5176,70.2279 44.9837,70.2279C39.0375,70.2279 34.6539,67.7431 31.8327,62.7734C29.6408,58.8889 28.5449,53.8759 28.5449,47.7344C28.5449,44.1319 28.6968,41.2023 29.0007,38.9453C29.5432,34.9306 30.5957,31.5885 32.1582,28.9193C33.5037,26.6406 35.2669,24.8069 37.4479,23.418C39.6289,22.0291 42.2385,21.3346 45.2767,21.3346C49.6604,21.3346 53.1543,22.4577 55.7585,24.7038C58.3626,26.9499 59.8275,29.9392 60.153,33.6719L50.9082,33.6719Z" style="fill:white;fill-rule:nonzero;"/>
    </g>
</svg>
, <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="A">
        <circle cx="45" cy="45" r="45" style="fill:rgb(40,82,173);"/>
        <path d="M39.1243,50.8594L51.2988,50.8594L45.3092,31.9792L39.1243,50.8594ZM39.7428,21.0091L51.071,21.0091L68.0632,68.9909L57.1908,68.9909L54.0983,59.1276L36.4225,59.1276L33.1022,68.9909L22.6204,68.9909L39.7428,21.0091Z" style="fill:white;fill-rule:nonzero;"/>
    </g>
</svg>
, <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="N">
        <circle cx="45" cy="45" r="45" style="fill:rgb(252,204,10);"/>
        <path d="M25.8431,21.0091L36.3574,21.0091L55.4655,54.5052L55.4655,21.0091L64.8079,21.0091L64.8079,68.9909L54.7819,68.9909L35.1855,34.9089L35.1855,68.9909L25.8431,68.9909L25.8431,21.0091Z" style="fill:black;fill-rule:nonzero;"/>
    </g>
</svg>
, <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="Q">
        <circle cx="45" cy="45" r="45" style="fill:rgb(252,204,10);"/>
        <path d="M48.597,61.4063C49.1829,61.2543 49.9316,60.9831 50.8431,60.5924L45.9928,55.9701L51.1686,50.5664L56.0189,55.1888C56.7784,53.6263 57.3101,52.2591 57.6139,51.0872C58.0914,49.3294 58.3301,47.2786 58.3301,44.9349C58.3301,39.553 57.2287,35.3917 55.026,32.4512C52.8234,29.5106 49.6061,28.0404 45.3743,28.0404C41.403,28.0404 38.2346,29.451 35.8691,32.2721C33.5037,35.0933 32.321,39.3142 32.321,44.9349C32.321,51.5104 34.0137,56.2196 37.3991,59.0625C39.5909,60.9071 42.2168,61.8294 45.2767,61.8294C46.4269,61.8294 47.5336,61.6884 48.597,61.4063ZM66.7936,54.9609C65.9473,57.717 64.6994,60.0065 63.0501,61.8294L68.584,67.0052L63.3431,72.474L57.5488,67.0052C55.791,68.0686 54.2719,68.8173 52.9915,69.2513C50.8431,69.9674 48.2715,70.3255 45.2767,70.3255C39.0267,70.3255 33.8618,68.4592 29.7819,64.7266C24.834,60.2344 22.36,53.6372 22.36,44.9349C22.36,36.1675 24.8991,29.5378 29.9772,25.0456C34.1222,21.378 39.2763,19.5443 45.4395,19.5443C51.6461,19.5443 56.8544,21.4865 61.0645,25.3711C65.9256,29.8633 68.3561,36.1458 68.3561,44.2188C68.3561,48.4939 67.8353,52.0747 66.7936,54.9609Z" style="fill:black;fill-rule:nonzero;"/>
    </g>
</svg>
, <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="B">
        <circle cx="45" cy="45" r="45" style="fill:rgb(255,98,25);"/>
        <path d="M35.7389,29.3424L35.7389,39.9219L47.5228,39.9219C49.6278,39.9219 51.3368,39.5258 52.6497,38.7337C53.9627,37.9416 54.6191,36.5365 54.6191,34.5182C54.6191,32.283 53.7511,30.8073 52.015,30.0911C50.5176,29.592 48.6079,29.3424 46.2858,29.3424L35.7389,29.3424ZM35.7389,47.8646L35.7389,60.6576L47.5228,60.6576C49.6278,60.6576 51.2663,60.3754 52.4382,59.8112C54.5649,58.7695 55.6283,56.773 55.6283,53.8216C55.6283,51.326 54.5974,49.6115 52.5358,48.6784C51.3856,48.1576 49.7689,47.8863 47.6855,47.8646L35.7389,47.8646ZM61.9759,26.1198C63.4516,28.1597 64.1895,30.6011 64.1895,33.444C64.1895,36.3737 63.4516,38.7283 61.9759,40.5078C61.1513,41.5061 59.936,42.4175 58.3301,43.2422C60.7823,44.1319 62.6324,45.5425 63.8802,47.474C65.128,49.4054 65.752,51.7491 65.752,54.5052C65.752,57.3481 65.0358,59.898 63.6035,62.1549C62.6921,63.6523 61.5527,64.911 60.1855,65.931C58.6447,67.1029 56.8273,67.9058 54.7331,68.3398C52.6389,68.7739 50.3657,68.9909 47.9134,68.9909L26.1686,68.9909L26.1686,21.0091L49.4759,21.0091C55.357,21.0959 59.5237,22.7995 61.9759,26.1198Z" style="fill:white;fill-rule:nonzero;"/>
    </g>
</svg>
, <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="D">
        <circle cx="45" cy="45" r="45" style="fill:rgb(255,98,25);"/>
        <path d="M35.7389,29.3424L35.7389,60.6576L44.9837,60.6576C49.7146,60.6576 53.0132,58.3247 54.8796,53.6589C55.8995,51.0981 56.4095,48.049 56.4095,44.5117C56.4095,39.6289 55.6445,35.88 54.1146,33.265C52.5846,30.65 49.541,29.3424 44.9837,29.3424L35.7389,29.3424ZM54.0983,22.0508C57.462,23.1576 60.1855,25.1866 62.2689,28.138C63.9399,30.5252 65.0792,33.1076 65.6868,35.8854C66.2945,38.6632 66.5983,41.3108 66.5983,43.8281C66.5983,50.2083 65.3179,55.612 62.7572,60.0391C59.2849,66.0069 53.9247,68.9909 46.6764,68.9909L26.0059,68.9909L26.0059,21.0091L46.6764,21.0091C49.6495,21.0525 52.1235,21.3997 54.0983,22.0508Z" style="fill:white;fill-rule:nonzero;"/>
    </g>
</svg>
, <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="F">
        <circle cx="45" cy="45" r="45" style="fill:rgb(255,98,25);"/>
        <path d="M29.7168,21.0742L63.7337,21.0742L63.7337,29.5052L39.6777,29.5052L39.6777,40.5404L60.7389,40.5404L60.7389,48.8737L39.6777,48.8737L39.6777,68.9909L29.7168,68.9909L29.7168,21.0742Z" style="fill:white;fill-rule:nonzero;"/>
    </g>
</svg>
, and <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="M">
        <circle cx="45" cy="45" r="45" style="fill:rgb(255,98,25);"/>
        <path d="M54.1146,21.0091L68.5352,21.0091L68.5352,68.9909L59.1927,68.9909L59.1927,36.5365C59.1927,35.6033 59.2036,34.2958 59.2253,32.6139C59.247,30.9321 59.2578,29.6354 59.2578,28.724L50.1758,68.9909L40.4427,68.9909L31.4258,28.724C31.4258,29.6354 31.4366,30.9321 31.4583,32.6139C31.48,34.2958 31.4909,35.6033 31.4909,36.5365L31.4909,68.9909L22.1484,68.9909L22.1484,21.0091L36.7318,21.0091L45.4557,58.737L54.1146,21.0091Z" style="fill:white;fill-rule:nonzero;"/>
    </g>
</svg>
 are often delayed, but passable. At night they become especially risky.</li>
    <li><strong>Tier 3:</strong> The <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="G">
        <circle cx="45" cy="45" r="45" style="fill:rgb(109,190,69);"/>
        <path d="M56.4095,35.9831C55.65,32.7062 53.7945,30.4167 50.8431,29.1146C49.1938,28.3984 47.36,28.0404 45.3418,28.0404C41.4789,28.0404 38.3051,29.4998 35.8203,32.4186C33.3355,35.3375 32.0931,39.7266 32.0931,45.5859C32.0931,51.4887 33.4386,55.6662 36.1296,58.1185C38.8205,60.5707 41.8804,61.7969 45.3092,61.7969C48.673,61.7969 51.429,60.8257 53.5775,58.8835C55.7259,56.9412 57.0497,54.3967 57.5488,51.25L46.4486,51.25L46.4486,43.2422L66.4355,43.2422L66.4355,68.9909L59.7949,68.9909L58.7858,63.0013C56.8544,65.2799 55.1183,66.8859 53.5775,67.819C50.9299,69.4466 47.6747,70.2604 43.8118,70.2604C37.4533,70.2604 32.245,68.0577 28.1868,63.6523C23.9551,59.2253 21.8392,53.1706 21.8392,45.4883C21.8392,37.7192 23.9768,31.4909 28.252,26.8034C32.5271,22.1159 38.1803,19.7721 45.2116,19.7721C51.3097,19.7721 56.2088,21.3184 59.9089,24.4108C63.6089,27.5033 65.7303,31.3607 66.2728,35.9831L56.4095,35.9831Z" style="fill:white;fill-rule:nonzero;"/>
    </g>
</svg>
, <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="L">
        <circle cx="45" cy="45" r="45" style="fill:rgb(167,169,172);"/>
        <path d="M29.7168,21.0091L39.7428,21.0091L39.7428,60.3646L63.5059,60.3646L63.5059,68.9909L29.7168,68.9909L29.7168,21.0091Z" style="fill:white;fill-rule:nonzero;"/>
    </g>
</svg>
, <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="J">
        <circle cx="45" cy="45" r="45" style="fill:rgb(153,100,51);"/>
        <path d="M37.3991,50.7943L37.3991,51.901C37.4859,55.612 37.8928,58.2216 38.6198,59.7298C39.3468,61.2381 40.9039,61.9922 43.291,61.9922C45.6565,61.9922 47.219,61.1675 47.9785,59.5182C48.4342,58.5417 48.6621,56.8924 48.6621,54.5703L48.6621,21.0091L58.6882,21.0091L58.6882,54.4076C58.6882,58.4874 57.9829,61.7209 56.5723,64.1081C54.1851,68.1445 49.8774,70.1628 43.6491,70.1628C37.4208,70.1628 33.2433,68.5297 31.1165,65.2637C28.9898,61.9976 27.9264,57.5434 27.9264,51.901L27.9264,50.7943L37.3991,50.7943Z" style="fill:white;fill-rule:nonzero;"/>
    </g>
</svg>
, and <?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg class="subway-icon" width="100%" height="100%" viewBox="0 0 90 90" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:1.41421;">
    <g id="Z">
        <circle cx="45" cy="45" r="45" style="fill:rgb(153,100,51);"/>
        <path d="M26.3314,60.5273L51.1035,29.5052L26.9499,29.5052L26.9499,21.0091L63.6035,21.0091L63.6035,29.0495L38.5059,60.5273L63.6686,60.5273L63.6686,68.9909L26.3314,68.9909L26.3314,60.5273Z" style="fill:white;fill-rule:nonzero;"/>
    </g>
</svg>
 are to be avoided if at all possible. These lines may as well not exist at night. Sorry, Williamsburg. </li>
</ul>


<blockquote class="scary-math">
    <p class="scary-math-redacted">[ Math redacted ]</p>
    <div class="scary-math-toggle">
        <span class="show">Show Math</span>
        <span class="hide">Hide Math</span>
    </div>
    <div class="math-content">
        <div class="inner">

    <p>Or more simply,</p>
    <p>$$f(L,t)= \sum\limits_{l=0}^L \left(\frac{1}{r_{tl}} \cdot e_l + d_{tl} \right)+5(L-1)$$</p>
    <p>Where...</p>
    <p>$$\begin{align}
        f(L,t) =& \text{ The actual time in minutes of a route} \\
           e_l =& \text{ The estimate your app gave for leg } l \text{, on the local train} \\
        r_{tl} =& \text{ reliability of train leg } l \text{ at time } t \\
        d_{tl} =& \text{ universally understood delay of the mode of transit for leg } l \text{ at time } t \\
             L =& \text{ Number of legs in this route, implies } L-1 \text{ transfers }
    \end{align}$$</p>
    <p>Using lookup tables...</p>
    <p>$$\begin{alignat*}{7}
    & \textbf{Transit Mode} \quad && \textbf{Day}   \enspace &&             \qquad &&  \textbf{Night} \enspace && \\
    & \text{Bus}            \quad && r_{tl} = 0.6,  \enspace && d_{tl} = 5  \qquad &&  r_{tl} = 0.75, \enspace && d_{tl} = 15 \\
    & \text{SBS}            \quad && r_{tl} = 0.75, \enspace && d_{tl} = 3  \qquad &&  r_{tl} = 1.0,  \enspace && d_{tl} = 5  \\
    & \text{Tier 1 Train}   \quad && r_{tl} = 1.0,  \enspace && d_{tl} = 0  \qquad &&  r_{tl} = 0.75, \enspace && d_{tl} = 3  \\
    & \text{Tier 2 Train}   \quad && r_{tl} = 0.75, \enspace && d_{tl} = 0  \qquad &&  r_{tl} = 0.5,  \enspace && d_{tl} = 5  \\
    & \text{Tier 3 Train}   \quad && r_{tl} = 0.6,  \enspace && d_{tl} = 3  \qquad &&  r_{tl} = 0.3,  \enspace && d_{tl} = 15 \\
\end{alignat*}$$</p>


        </div>
    </div>
</blockquote>




<h3>Walking</h3>
<p>Most transit trips involve walking. For the most part, your app will account for this, but there are a few exceptions. By positioning yourself on the correct part of the platform to board at the correct car (closest to staircase), you can save 1-2 minutes of walking down the platform at your destination. There’s nothing quite like having the doors open at your destination station and being the very first person to ascend to the street.</p>
<p>Memorizing station layouts is the most reliable way to pick your car, but there are other strategies. The Google Maps app displays all station exits, and it’s often easy to pick the right car by looking there.</p>



<figure class="progressive-image tight"
        data-small="/img/res/400/writing/subway-exit-locations.png"
        data-medium="/img/res/800/writing/subway-exit-locations.png"
        data-large="/img/res/1600/writing/subway-exit-locations.png"
        data-raw="/img/res/raw/writing/subway-exit-locations.png"
        data-alt="Subway exit locations"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 95.41984732824427%"></div>
    <img class="thumbnail"
        alt="Subway exit locations"
        src="/img/res/20/writing/subway-exit-locations.png"alt="">



</figure>


<h5>When taking the 1 train to Christopher Street or transferring to the 7 at Times Square, riders should choose in the middle car to cut down on wasted time.</h5>

<p>If you want to be even more confident, Exit Strategy or CityMapper can be used to determine which car is best to nail your transfer or exit swiftly.</p>


<blockquote class="scary-math">
    <p class="scary-math-redacted">[ Math redacted ]</p>
    <div class="scary-math-toggle">
        <span class="show">Show Math</span>
        <span class="hide">Hide Math</span>
    </div>
    <div class="math-content">
        <div class="inner">

    <p>This gives us:</p>
    <p>$$f(L,t)= \sum\limits_{l=0}^L \left(\frac{1}{r_{tl}} \cdot e_l + d_{tl}\right) + 5(L-1) - o_w$$</p>
    <p>Where...</p>
    <p>$$\begin{align}
        f(L,t) =& \text{ The actual time in minutes of a route} \\
           e_l =& \text{ The estimate your app gave for leg } l \text{, on the local train} \\
        r_{tl} =& \text{ reliability of train leg } l \text{ at time } l \\
        d_{tl} =& \text{ universally understood delay of the mode of transit for leg } l \text{ at time } t \\
             L =& \text{ Number of legs in this route, implies } L-1 \text{ transfers} \\
           o_w =& \text{ The number of minutes to be saved with walking optimizations,} \\
                & \text{ usually } 1 \text{ minute, but depends on station layouts.}
       \end{align}$$
   </p>
    <p>Using lookup tables...</p>
    <p>$$\begin{alignat*}{7}
    & \textbf{Transit Mode} \quad && \textbf{Day}   \enspace &&             \qquad &&  \textbf{Night} \enspace && \\
    & \text{Bus}            \quad && r_{tl} = 0.6,  \enspace && d_{tl} = 5  \qquad &&  r_{tl} = 0.75, \enspace && d_{tl} = 15 \\
    & \text{SBS}            \quad && r_{tl} = 0.75, \enspace && d_{tl} = 3  \qquad &&  r_{tl} = 1.0,  \enspace && d_{tl} = 5  \\
    & \text{Tier 1 Train}   \quad && r_{tl} = 1.0,  \enspace && d_{tl} = 0  \qquad &&  r_{tl} = 0.75, \enspace && d_{tl} = 3  \\
    & \text{Tier 2 Train}   \quad && r_{tl} = 0.75, \enspace && d_{tl} = 0  \qquad &&  r_{tl} = 0.5,  \enspace && d_{tl} = 5  \\
    & \text{Tier 3 Train}   \quad && r_{tl} = 0.6,  \enspace && d_{tl} = 3  \qquad &&  r_{tl} = 0.3,  \enspace && d_{tl} = 15 \\
\end{alignat*}$$</p>


        </div>
    </div>
</blockquote>




<h3>Managing express trains</h3>
<p>Once you have your route planned, you may find that you’re riding on a line that has local and express trains. So which do you take? Well, it depends. Imagine you’re standing at a station that has both express and local trains departing towards your destination. You look at the arrivals board.</p>
<p>If the express train will arrive first, it’s almost always a good idea to take it. Even if your final destination is a local stop and you need to transfer back to the local, taking the express could get you onto a local train that arrives sooner.</p>
<p>If the local train comes first, though, you have a predicament. The correct train to take depends on how many local stops you could skip on the express, which each train is arriving, and the periodicity of (or distance between) local trains. The time between trains varies greatly, depending on train line and time of day. Go ahead and <a href="https://en.wikipedia.org/wiki/List_of_New_York_City_Subway_services#Train_intervals">memorize this chart</a>, or just look up how frequently your line is running on Google Maps.</p>



<figure class="progressive-image tight"
        data-small="/img/res/400/writing/subway-local-train-periodicity.png"
        data-medium="/img/res/800/writing/subway-local-train-periodicity.png"
        data-large="/img/res/1600/writing/subway-local-train-periodicity.png"
        data-raw="/img/res/raw/writing/subway-local-train-periodicity.png"
        data-alt="Subway local train periodicity"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 95.41984732824427%"></div>
    <img class="thumbnail"
        alt="Subway local train periodicity"
        src="/img/res/20/writing/subway-local-train-periodicity.png"alt="">



</figure>


<h5>Tapping on the station in the transit overview in Google Maps displays departure times. Here, the 1 train runs every 4-5 minutes.</h5>

<p>That said, in general it’s never worth waiting for an express train to skip 2 or fewer local stops. Waiting 2 minutes to skip 3 stops is acceptable, and waiting 3 minutes to skip 4 stops makes sense. Beyond 3 minutes though, the trade off becomes less favorable. I’d be willing to wait 5 minutes to skip 8 stops.</p>


<blockquote class="scary-math">
    <p class="scary-math-redacted">[ Math redacted ]</p>
    <div class="scary-math-toggle">
        <span class="show">Show Math</span>
        <span class="hide">Hide Math</span>
    </div>
    <div class="math-content">
        <div class="inner">

    <p>This simplified general rule can be modeled as:</p>


<figure class="progressive-image tight inline"
        data-small="/img/res/400/writing/subway-tradeoff-graph.png"
        data-medium="/img/res/800/writing/subway-tradeoff-graph.png"
        data-large="/img/res/1600/writing/subway-tradeoff-graph.png"
        data-raw="/img/res/raw/writing/subway-tradeoff-graph.png"
        data-alt="Subway tradeoff graph"

        >
    <div class="aspect-ratio-holder"
        style="padding-bottom: 64.47453255963894%"></div>
    <img class="thumbnail"
        alt="Subway tradeoff graph"
        src="/img/res/20/writing/subway-tradeoff-graph.png"alt="">



</figure>


    <p>$$6 \log(s_l-1)$$</p>
    <p>Where...</p>
    <p>$$s_l = \text{ The number of skippable local-only stops on the express line for leg } l $$</p>

    <p>If your final destination is an express stop, the total transit time, adjusting for express trains is:</p>

    <p>$$e_l+\min(w_{loc},w_{exp} - 6 \log(s_l-1))$$</p>

    <p>Where...</p>
    <p>$$\begin{align}
            e_l =& \text{ The estimate your app gave for leg } l \text{, on the local train} \\
            s_l =& \text{ The number of skippable local-only stops on express line on leg } l \\
        w_{loc} =& \text{ The wait for local train at the first express stop} \\
                 & \text{ (0 if departing from a local-only station)} \\
        w_{exp} =& \text{ The wait for express train at the first express stop }
     \end{align}$$</p>

    <p>If your final destination is a local-only stop, however, the total transit time will depend on the periodicity:</p>

    <p>$$e_l+w_{loc}-\left \lfloor{\tfrac{6 \log(s_l-1)-w_{exp}}{p_t}}\right \rfloor p_t$$</p>

    <p>Where...</p>
    <p>$$\begin{align}
           e_l =& \text{ The estimate your app gave for leg } l \text{, on the local train} \\
           s_l =& \text{ The number of skippable local-only stops on express line on leg } l \\
       w_{loc} =& \text{ The wait for local train at the first express stop} \\
                & \text{ (0 if departing from a local-only station)} \\
       w_{exp} =& \text{ The wait for express train at the first express stop} \\
           p_t =& \text{ The periodicity of the local train at time} t
   \end{align}$$</p>


    <p>Expressed together, we get:</p>

    <p>$$
        \begin{align}
                X_l & \Big[e_l+\min(w_{loc},w_{exp} - 6 \log(s_l-1))\Big] + \\
            (1-X_l) & \Big[e_l+w_{loc}-\left \lfloor{\tfrac{6
                      \log(s_l-1) - w_{exp}}{p_t}}\right \rfloor p_t\Big]
        \end{align}
    $$</p>

    <p>Where...</p>
    <p>$$\begin{align}
            e_l =& \text{ The estimate your app gave for leg } l \text{, on the local train} \\
            s_l =& \text{ The number of skippable local-only stops on express line on leg } l \\
        w_{loc} =& \text{ The wait for local train at the first express stop} \\
                 & \text{ (0 if departing from a local-only station)}\\
        w_{exp} =& \text{ The wait for express train at the first express stop} \\
            p_t =& \text{ The periodicity of the local train at time } t \\
            X_l =& \begin{cases}1 & \text{if leg } l \text{ ends at an express stop} \\ 0 & otherwise\end{cases}
   \end{align}$$</p>

    <p>This yields our final equtation:</p>
    <p>$$
        \begin{alignat*}{3}
            f(L,t) = \sum\limits_{l=0}^L \bigg\{
                & \frac{1}{r_{tl}} \cdot \bigg( && X_l \Big[ e_l+\min(w_{loc},w_{exp} - 6 \log(s_l-1)) \Big] + \\
                &                     && (1-X_l) \Big[ e_l+w_{loc}-\left \lfloor{ \tfrac{6
                                         \log(s_l-1)-w_{exp}}{p_t}}\right \rfloor p_t \Big] \bigg) \\
                & + d_{tl}            && \bigg \} + 5(L-1) - o_w
        \end{alignat*}
    $$</p>

    <p>Where...</p>
    <p>$$\begin{align}
         f(L,t) =& \text{ The actual time in minutes of a route} \\
         d_{tl} =& \text{ universally understood delay of the mode of transit for leg } l \text{ at time } t \\
            e_l =& \text{ The estimate your app gave for leg } l \text{, on the local train} \\
              L =& \text{ Number of legs in this route, implies } L-1 \text{ transfers} \\
            o_w =& \text{ The number of minutes to be saved with walking optimizations,} \\
                 & \text{ usually 1 minute, but depends on station layouts.} \\
            p_t =& \text{ The periodicity of the local train at time } t \\
         r_{tl} =& \text{ reliability of train leg } l \text{ at time } t \\
            s_l =& \text{ The number of skippable local-only stops on express line on leg } l \\
        w_{exp} =& \text{ The wait for express train at the first express stop} \\
        w_{loc} =& \text{ The wait for local train at the first express stop} \\
                 & \text{ (0 if departing from a local-only station)}\\
            X_l =& \begin{cases}1 & \text{if leg } l \text{ ends at an express stop} \\ 0 & \text{otherwise}\end{cases}
    \end{align}$$</p>

    <p>Using lookup tables...</p>
    <p>$$\begin{alignat*}{7}
    & \textbf{Transit Mode} \quad && \textbf{Day}   \enspace &&             \qquad &&  \textbf{Night} \enspace && \\
    & \text{Bus}            \quad && r_{tl} = 0.6,  \enspace && d_{tl} = 5  \qquad &&  r_{tl} = 0.75, \enspace && d_{tl} = 15 \\
    & \text{SBS}            \quad && r_{tl} = 0.75, \enspace && d_{tl} = 3  \qquad &&  r_{tl} = 1.0,  \enspace && d_{tl} = 5  \\
    & \text{Tier 1 Train}   \quad && r_{tl} = 1.0,  \enspace && d_{tl} = 0  \qquad &&  r_{tl} = 0.75, \enspace && d_{tl} = 3  \\
    & \text{Tier 2 Train}   \quad && r_{tl} = 0.75, \enspace && d_{tl} = 0  \qquad &&  r_{tl} = 0.5,  \enspace && d_{tl} = 5  \\
    & \text{Tier 3 Train}   \quad && r_{tl} = 0.6,  \enspace && d_{tl} = 3  \qquad &&  r_{tl} = 0.3,  \enspace && d_{tl} = 15 \\
\end{alignat*}$$</p>


        </div>
    </div>
</blockquote>




<h3>Try it out</h3>
<p>For those of you that prefer apps and websites to good old fashioned math, I also made this handy calculator to determine the real length of your predicted trip.</p>

<form>
    <div class="form-control">
        <label>Time of day</label>
        <ul class="radio-options">
            <li class="radio-option">
                <input type="radio" checked name="calc-time-of-day" id="calc-time-of-day-day" value="day">
                <label for="calc-time-of-day-day">Day</label>
            </li>
            <li class="radio-option">
                <input type="radio" name="calc-time-of-day" id="calc-time-of-day-night" value="night">
                <label for="calc-time-of-day-night">Night</label>
            </li>
        </ul>
    </div>

    <div class="form-control">
        <label for="calc-walking-optimizations">Walking time avoidable with train car choice (min)</label>
        <input type="number" min="0" max="5" value="0" id="calc-walking-optimizations">
    </div>
    <ul class="legs" id="legs"></ul>
    <div class="num-leg-buttons">
        <div class="button no-arrow" id="add-leg">Add Leg</div>
        <div class="button no-arrow hidden" id="remove-leg">Remove Leg</div>
    </div>
    <div class="form-control output-container">
        <label><h4>Total Trip Length</h4></label>
        <p><strong><span id="output-minutes-total">0</span> minutes</strong></p>
    </div>
</form>

<h3>You’ve got this</h3>
<p>It can be a lot to take in, I know. But I promise by following my advice you’ll shave seconds, perhaps even low single-digit minutes off of your journey. Happy riding!</p>
<p><em>Does my math not add up? Shoot me a <a href="https://twitter.com/danrschlosser">tweet</a> or <a href="mailto:dan@schlosser.io">email</a> and let me know.</em></p>

<script src="/js/scary-math.js"></script>
