---
hero_style: full_bleed
title: Respect Yourself! Use Gulp.
date: 2016-01-10
category: Writing
featured_image: writing/respect-yourself.jpg
hero_image: writing/respect-yourself-hero.jpg
description: Making websites just got a lot easier. When it comes to web development, there’s a lot to learn.
imageRoot: writing
---

#### *Making websites just got a lot easier.*

When it comes to web development, there’s a lot to learn.

Maybe someone has told you to use [vendor prefixes](http://css-snippets.com/browser-prefix/) for [cross-browser compatibility](https://www.smashingmagazine.com/2010/06/the-principles-of-cross-browser-css-coding/), to [minify your code](https://developers.google.com/web/fundamentals/performance/optimizing-content-efficiency/optimize-encoding-and-transfer?hl=en) to decrease load time, or to use a linter so that your [CSS](http://csslint.net/) and [JavaScript](http://jshint.com/) follows best practices. Maybe someone has ranted about how [using SCSS is better than using CSS](http://www.webdesignerdepot.com/2014/08/5-reasons-you-should-be-using-sass-today/), or about why [templating engines are all the rage right now](http://www.creativebloq.com/web-design/templating-engines-9134396). Or maybe this is the first you’re hearing of it, and you have no idea what setup to use.

**Trying to figure out “the right way” can be intimidating.** Respect your sanity and your time: Gulp will save both.

![The Gulp logo on a red background](./gulp/gulp.jpg)

[Gulp](http://gulpjs.com) is a program that you can use to automate everything about developing on your project. It’s called a *build system*, *build tool*, or *task runner*. Instead of having to memorize eight obscure commands to get your project running, Gulp lets you use one. Gulp’s philosophy is that it should be easy to combine a bunch of programs together into one unified task.

> Gulp does everything short of writing your code for you.

It’s amazing! Since I’ve learned to use it my productivity has skyrocketed, and so has my code quality.

So how does it work? The trick with Gulp is that it does very little on its own. All its power comes from the massive [library of plugins](http://gulpjs.com/plugins/) that can be chained together with relative ease, using configurations in a file called “Gulpfile.js”. Let me give you an example:

When [Jeff Hilnbrand](https://medium.com/u/2fa5ff90fb) and I started [Minimill](https://minimill.co) together I knew that we’d need a solid web workflow to be efficient and consistent, and so I built an [open source project template](https://github.com/minimill/project-template) that uses Gulp. Our Gulpfile allows us to:

- Install the project in just [three commands](https://github.com/minimill/project-template#developing).
- Use [Handlebars.js](http://handlebarsjs.com/) to keep our HTML organized into templates and partials.
- Use [SCSS](http://sass-lang.com/) to keep our CSS organized into logical pieces.
- Use [Autoprefixer](https://css-tricks.com/autoprefixer/) to automatically insert browser prefixes where necessary to handle cross browser compatibility.
- Use [Browsersync](https://www.browsersync.io/) to automatically launch a development version of our website, reload the page whenever we change the HTML, and inject changes to CSS, JavaScript, and images with needing to reload.
- Use [HTML Minifier](https://github.com/kangax/html-minifier), [CSSNano](https://github.com/ben-eb/cssnano), [UglifyJS](https://github.com/mishoo/UglifyJS), and [ImageMin](https://github.com/imagemin/imagemin) to compress and optimize our HTML, CSS, JavaScript, and images, respectively.
- Use [SCSS-Lint](https://github.com/brigade/scss-lint), [JSHint](http://jshint.com/), and [JSCS](http://jscs.info/) to perform [linting](https://en.wikipedia.org/wiki/Lint_%28software%29) and style checking on our SCSS and JavaScript files.

All with one command from terminal:

```bash
gulp serve
```

It’s hard to describe how empowering Gulp can be to those who haven’t tried it. It takes all of the hassle, stress and confusion away from web development, letting you harness the power of its plugin library without worrying about how to use each individual program. With a *stream*lined build process and more logical Gulpfile syntax, it gives build tools a major usability facelift.

### Get started now!

Sold? Drop what you’re doing and try out Gulp. You’ll thank yourself later for all the time you’ve saved. Here’s how:

- **Clone my [project template](https://github.com/minimill/project-template)**, and mess around with it! Follow the installation instructions in the README file and see what it’s like. If you have any problems, feel free to [tweet at me](https://twitter.com/danrschlosser) or [file an issue](https://github.com/minimill/project-template/issues/new).
- **Try [this tutorial](https://travismaynard.com/writing/getting-started-with-gulp)** to get started with Gulp. It’s easy to follow and doesn’t skip any steps.
- **Start from scratch** using Gulp’s [4-step installation guide](https://github.com/gulpjs/gulp/blob/master/docs/getting-started.md) and then install whatever [plugins](http://gulpjs.com/plugins/) catch your fancy.

### Alternatives to Gulp

There have been plenty of build tools before Gulp that may be better suited to your project’s needs. Here are two popular alternatives (and why you might choose Gulp instead):

![An animated Make logo](./gulp/make.gif)

##### Make doesn’t have a logo, but if it did, it would look something like this.

#### [Make](https://www.gnu.org/software/make/)

The oldest build tool that’s still in active use today is Make, a program that comes preinstalled on Linux and Mac OSX. Make is built for projects that compile in pieces, especially C and C++ projects. In your Makefile, you create a tree of dependencies and write out bash commands to build each file from its parts. If any of a file’s dependencies are modified, Make knows to run only the commands necessary to rebuild the final product from the changed files.

Make has no concept of a “Make plugin” because all it does is run bash commands, so anything you could do from your terminal you can do from Make.

It’s a popular choice for many developers and an important tool to learn. But if you’re working on a web project, Gulp makes it easier to perform web development-specific tasks.

![The Grunt JavaScript Task Runner logo](./gulp/grunt.jpg)

#### [Grunt](http://gruntjs.com/)

The closer relative to Gulp is Grunt, a build tool that popularized a plugin-based system. Unlike Gulp, Grunt’s plugins are designed around commonly-used tasks, each one configured in the Gruntfile.

Gulp was designed to alleviate many of the aggravations associated with Grunt. For starters, Gulp uses *Node.js streams* to connect each plugin to the next. This means that tasks run faster on Gulp because streams remove the need to create temporary files at each step of the build process. Gulp’s “code over configuration” philosophy makes Gulpfiles more intuitive than Gruntfiles. Instead of writing lines and lines of configurations (as is the standard for Gruntfiles), Gulp will have you creating tasks using the plugins as building blocks, streaming one plugin into the next. For many, it’s a [matter](https://medium.com/@preslavrachev/gulp-vs-grunt-why-one-why-the-other-f5d3b398edc4#.6oycmkvez) of [preference](http://www.hongkiat.com/blog/gulp-vs-grunt/), but if you’re picking your first build tool, Gulp is the way to go.
