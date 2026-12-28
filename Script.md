# 🎬 Nối Thú: Presentation Script

A script for showing the tile-connect puzzle to a customer, in a live demo or a screen-recorded
video. It runs about **3 minutes 20 seconds**. Shorter versions for a quick pitch or a social post are at
the end.

> **Live link:** https://ngothanhnam96.github.io/portfolio-AI_Pikachu_XepHinh/
> (check before presenting)

---

## Before you start

- [ ] Open the live link in a fresh browser window, full screen, sound **on**.
- [ ] Clear saved progress (DevTools → Application → Local Storage, keys starting
      `noi-thu:`) so the demo starts on level 1 with the plain board.
- [ ] Open a second tab on a later level, so you can show a gravity mode without clearing three
      boards live.
- [ ] Pick the two gravity modes you will show. "Fall" reads best first; "split from the centre"
      is the one that gets the reaction.
- [ ] Have a phone ready — the board turns to 16 × 9 in portrait, which is worth showing.
- [ ] Open a third tab on `…/?nye=20`, so the midnight countdown and the firework finale are
      twenty seconds away whenever you want them. Do not open it early, or the show will be over.

---

## Main script (≈ 3 min 20 s)

### Scene 1: The hook (0:00 – 0:20)

**On screen:** the board, 9 × 16, full of animals.

**Say (EN):**
> "This is Nối Thú, a tile-connect puzzle — the genre Vietnam knows as xếp hình nối thú. Find
> two identical animals and join them with a line that turns at most twice, before the clock
> runs out. What makes this one different is that every level changes how the board behaves
> after a pair disappears."

**Say (VI):**
> "Đây là Nối Thú, game xếp hình nối thú quen thuộc. Tìm hai con vật giống nhau và nối chúng
> bằng đường gấp tối đa hai lần, trước khi hết giờ. Điểm khác biệt: mỗi màn lại đổi cách bàn cờ
> chuyển động sau khi một cặp biến mất."

---

### Scene 2: The rule (0:20 – 0:50)

**Action:** match two pairs. Point at the drawn connecting line, including one that wraps around
the outside edge.

> "The line is drawn so you can see why a match was legal. Two turns at most — and the path is
> allowed to go around the outside of the board, which is the move people miss."

---

### Scene 3: Gravity (0:50 – 1:40)

**Action:** the second tab. Clear a pair in "fall", then show a level in "split from the centre".

> "Nine gravity modes: still, fall, rise, slide left, slide right, collapse to the centre, split
> from the centre, and so on. The same rule, a different board every time, and it keeps a very
> old genre interesting past level three. The board never deadlocks: if no move is left it
> shuffles itself."

**Show:** a hint and a shuffle.

> "Three hints on the first levels, five from level four, one more every three levels, up to
> eight."

---

### Scene 4: The hidden picture (1:40 – 2:15)

**Action:** clear enough tiles that the picture behind shows through, then finish the level.

> "There is a picture behind every level. It shows through as the tiles go, and it is fully
> revealed when you clear the board — six original scenes, drawn as SVG by code. That is the
> reason to finish a level rather than restart it."

---

### Scene 4b: Midnight (2:15 – 2:35)

**Action:** switch to the `?nye=20` tab and let the clock run down. Say this over the fireworks.

**Say (EN):**
> "The page around the board is New Year's Eve — the town's lights are on, the clock tower is
> at two minutes to twelve, and the band at the bottom counts down to midnight in the player's
> own time zone. At zero the sky goes up. It is a seasonal skin: the puzzle underneath is
> untouched, and the same hook works for Tết, a festival or a campaign launch date."

**Say (VI):**
> "Khung nền quanh bàn chơi là đêm giao thừa — phố lên đèn, tháp đồng hồ chỉ gần mười hai giờ,
> và dải đếm ngược phía dưới chạy tới thời khắc giao thừa theo giờ máy người chơi. Tới số 0,
> pháo hoa nổ. Đây là lớp áo theo mùa: luật chơi không đổi, và có thể đổi thành Tết hay ngày
> ra mắt chiến dịch."

---

### Scene 5: Proven solvable (2:35 – 3:00)

**Say:**
> "The hard part of this genre is not the path finder, it is knowing the board can actually be
> cleared. The tests include a solver that clears full levels in every one of the nine gravity
> modes, which is the only honest way to make that claim."

**Show:** the combo counter and the time bonus at the end of a level.

---

### Scene 6: Phone, keyboard and close (3:00 – 3:20)

**On screen:** the phone with the 16 × 9 board; then play a move with the arrow keys and Enter.

> "Mouse, touch or the full keyboard, light and dark theme, and background music that is
> synthesised in code like everything else."

**Closing line:**
> "Nối Thú is a puzzle people already know how to play, with nine twists, hidden art, and
> nothing to install. It is an easy fit for a campaign or a portal. Let's talk about yours."

---

## Selling points to have ready

Use these when the customer asks questions.

| They ask | You answer |
|----------|-----------|
| "Who is it for?" | Casual portals, brand campaigns and events, and the Vietnamese market in particular — this genre needs no explaining here. |
| "Is this a clone?" | No. It uses the tile-connect rule, which is a genre, with its own animals, art, gravity modes, hidden scenes and music. |
| "Can we use our own tiles?" | Yes. The animals and the hidden scenes are data and drawing code; brand icons drop in without touching the rules. |
| "Does the board ever get stuck?" | No. If no legal move remains it shuffles itself, and the solver tests prove levels can be cleared in every gravity mode. |
| "Can it be seasonal?" | It already is: the page around the board is a New Year's Eve night with a live countdown and fireworks at midnight. The skin is separate from the game, so Tết, a festival or a launch date is a change to one module. |
| "Any image or sound files?" | None. Tiles and the hidden pictures are SVG drawn in code; the four music loops and the effects are Web Audio. |
| "Does it work on a phone?" | Yes — the board turns to 16 × 9 in portrait. |
| "Is it keyboard accessible?" | Yes, fully: arrows to move, Enter or Space to select. |
| "How do we know it works?" | 81 automated tests, including the solver that clears whole levels in all nine modes. |

---

## Short versions

### 30-second pitch

> "Nối Thú is a tile-connect puzzle in the browser: join two identical animals with a line that
> turns at most twice. The twist is gravity — nine modes that move the board after every match,
> so the same rule plays differently on every level. There is a hidden picture behind each board
> that is revealed as you clear it, the board shuffles itself rather than deadlocking, and a
> solver in the test suite proves levels can be cleared in every mode. No images, no audio files,
> no dependencies."

### Social post / message to a client

> 🐾 **Nối Thú**: the tile-connect puzzle, with gravity.
>
> Join two identical animals with a line of at most two turns. Then the board moves: tiles fall,
> rise, slide, collapse to the centre or split from it — nine modes, one per level.
>
> 🖼️ A hidden picture behind every board, revealed as you clear it
> 💡 Hints, shuffles, combos and a time bonus; it never deadlocks
> ⌨️ Mouse, touch or full keyboard · light and dark theme
> 🚫 No images, no audio files, no dependencies — tiles and scenes are code-drawn SVG
>
> Play it here: https://ngothanhnam96.github.io/portfolio-AI_Pikachu_XepHinh/
> Want it with your own tiles? Message me.

### Bài đăng tiếng Việt

> 🐾 **Nối Thú**: game nối thú quen thuộc, thêm trọng lực.
>
> Nối hai con vật giống nhau bằng đường gấp tối đa hai lần. Rồi bàn cờ chuyển động: ô rơi xuống,
> trôi lên, dạt trái phải, dồn vào giữa hay tách ra hai bên — chín kiểu, mỗi màn một kiểu.
>
> 🖼️ Mỗi màn có một bức tranh ẩn, hiện dần khi bạn ăn hết ô
> 💡 Gợi ý, xáo bài, combo và thưởng thời gian; không bao giờ bí nước
> ⌨️ Chuột, cảm ứng hoặc bàn phím · giao diện sáng và tối
> 🚫 Không ảnh, không file âm thanh, không thư viện — ô và tranh đều là SVG vẽ bằng code
>
> Chơi ngay: https://ngothanhnam96.github.io/portfolio-AI_Pikachu_XepHinh/
