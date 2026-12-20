# Run with the original site's locked bundle. Jekyll parses front matter,
# expands Liquid includes and highlights code before applying layouts.
require 'jekyll'
require 'json'

site = Jekyll::Site.new(Jekyll.configuration({
  'incremental' => false,
  'destination' => ARGV.fetch(0)
}))
site.process

documents = site.documents.map do |doc|
  {
    path: doc.relative_path,
    url: doc.url,
    date: doc.date,
    body: doc.content,
    excerpt: doc.data['excerpt'].to_s,
    data: doc.data.reject { |key, _| key == 'excerpt' }
  }
end
File.write(ARGV.fetch(1), JSON.pretty_generate(documents))
