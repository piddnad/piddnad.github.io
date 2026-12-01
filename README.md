[Piddnad's Blog](https://piddnad.github.io/)
==========

This repository hosts my Jekyll-based personal blog.

The theme is based on the clean, responsive Jekyll template [maupassant-jekyll](https://github.com/alafighting/maupassant-jekyll.git), with additional modifications inspired by [oukohou](https://github.com/oukohou) and the [oukohou blog theme](https://github.com/oukohou/oukohou.github.io). Thanks to the original authors.


## Simplest macOS setup (for this project)

Run all commands from the repository root.

### 1. Check environment

Dependencies are defined in `Gemfile`. Verified working local environment:

- Ruby `2.6.10`
- Bundler `1.17.2`

Check your versions:

```bash
ruby -v
bundle -v
```

### 2. Install dependencies

```bash
bundle check || bundle install
```

### 3. Build locally

```bash
bundle exec jekyll build
```

Build output is generated in `_site/`.

### 4. Run locally

```bash
bundle exec jekyll serve --host 127.0.0.1 --port 4000
```

Open: `http://127.0.0.1:4000`

Stop server: press `Ctrl + C`.

## Local deployment test (CLI)

To quickly verify the local deployment pipeline:

```bash
bundle exec jekyll serve --host 127.0.0.1 --port 4001 --detach
curl -I http://127.0.0.1:4001
pkill -f "jekyll serve --host 127.0.0.1 --port 4001"
```

Expected response includes: `HTTP/1.1 200 OK`.

## Writing posts: Chinese quotation marks

kramdown's smart quotes pick the wrong direction next to Chinese text
(`写到："xx"` renders as `写到：”xx”`). In Chinese paragraphs, type “ ” (or 「 」)
directly, or run the converter before committing:

```bash
python3 scripts/fix_quotes.py _posts/*.md          # dry run
python3 scripts/fix_quotes.py --write _posts/*.md  # rewrite in place
```

## Concert archive posts

The yearly concert posts keep the programmes in data, not in the Markdown:

- `_data/concerts_YYYY.yml`: date, time, venue, programme and encores, in Chinese and English (format notes at the top of the file).
- `_data/composers.yml`: composer names in both languages.
- `_includes/concert_index.html`, `concert_head.html`, `concert_program.html`: the overview list, each concert's heading and its programme card. Pass `data="concerts_2027"` to use another year's file.

The post itself only holds photos and prose (see `_posts/2026-12-01-classical_music_concert_archive_2026.md`). Each concert looks like this, with `lang="zh"` in the Chinese block and `lang="en"` in the English one:

```liquid
{% include concert_head.html id="260904" lang="zh" %}

<figure class="photo">
<img src="/imgs/2026concerts/260904.webp" alt="…" width="1600" height="1200" loading="lazy" decoding="async">
<figcaption>…</figcaption>
</figure>

### A heading for the write-up

The write-up…

{% include concert_program.html id="260904" lang="zh" %}
```

- Two photos side by side: `<figure class="photo-row"><div class="photo-row-imgs">` holding two `<img>` tags, each with `style="flex-grow: <width/height>"` so they come out the same height.
- Photos are metadata-free sRGB WebP files (1600 px, or 1400 px tall for portrait, quality 80) in `imgs/<year>concerts/`.
- Encores: `encores: []` shows "待补 / TBD"; `encores: ~` hides the section.

## Notes

- This repository tracks both `Gemfile` and `Gemfile.lock` for reproducible dependency resolution.
- If you add or update gems, run `bundle install` and restart `bundle exec jekyll serve`.
