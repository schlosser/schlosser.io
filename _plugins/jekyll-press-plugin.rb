# Skip the extra compression pass for development previews.
return if ENV["DISABLE_JEKYLL_PRESS"] == "true"

require 'jekyll-press'

# Jekyll Press expects this cache in StaticFile#write.
class Jekyll::StaticFile
  @@mtimes ||= {}
end
