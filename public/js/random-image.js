{
  const photos = JSON.parse(document.getElementById("photos").textContent);
  const shuffle = () => {
    for (const figure of document.querySelectorAll(".figure-placeholder")) {
      const [src, href] = photos[Math.floor(Math.random() * photos.length)];
      const link = document.createElement("a");
      link.href = href;
      const thumbnail = document.createElement("i");
      thumbnail.style.backgroundImage = 'url("/img/res/400/' + src + '")';
      link.append(thumbnail);
      figure.replaceChildren(link);
    }
  };
  document.getElementById("shuffle-button").addEventListener("click", shuffle);
  shuffle();
}
