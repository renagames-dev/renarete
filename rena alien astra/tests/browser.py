"""Exercise all three endings in Chrome through the same controls as a player."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from playwright.sync_api import sync_playwright


URL = (Path(__file__).resolve().parents[1] / "index.html").as_uri()
PUNCH = "punch_u4LmMsr.mp3"
LAUGH = "lasghter.mp3"
VICTORY = "galvao-acabou-vitoria-wesley.mp3"
# Expected routes, kept independent of the implementation to detect a swapped sign.
UPPER_SOLUTIONS = [True, False, False, True, False, True, True, False, True, False]


def advance(page, x):
    # Accelerate the fixed-step simulation between inputs without modifying its state.
    page.evaluate("""target => {
      while (Runner.snapshot().mode === 'run' && Runner.snapshot().scroll < target) {
        Runner.update(1/120);
      }
    }""", x)


def jump_over(page, x):
    advance(page, x - 51)
    page.keyboard.down("Space")
    advance(page, x + 9)
    page.keyboard.up("Space")


def play_to_finish(page, target):
    page.locator("#play").click()
    for i, upper in enumerate(UPPER_SOLUTIONS):
        gate = i * 940 + 575
        if (i < target) == upper:
            jump_over(page, gate)
        advance(page, gate + 20)
        state = page.evaluate("Runner.snapshot()")
        assert state["answered"] == i + 1 and state["grade"] == min(target, i + 1), state
        assert state["feedback"]["correct"] == (i < target)
        jump_over(page, gate + 220)
        if i in (3, 6, 8):
            jump_over(page, gate + 360)
    advance(page, 9400)
    if target >= 7:
        page.evaluate("for(let i=0;i<20;i++) Runner.update(.16)")
    mode = "won" if target >= 7 else "unqualified"
    page.wait_for_selector(f'#cabinet[data-mode="{mode}"]')
    state = page.evaluate("Runner.snapshot()")
    assert state["students"] == 10 and state["answered"] == 10 and state["lives"] == 1
    assert state["score"] == 100 * target + (1500 if target >= 7 else 0)
    assert page.locator("#grade").inner_text() == f"{target},0"
    assert f"Nota {target},0" in page.locator("#result").inner_text()
    assert page.evaluate("clips").count(PUNCH) == 10
    assert page.evaluate("clips").count(VICTORY) == int(target >= 7)
    assert LAUGH not in page.evaluate("clips")
    if target >= 7:
        page.wait_for_function("played.includes('galvao-acabou-vitoria-wesley.mp3')")
    print(f"Nota {target},0 -> {mode}, {state['score']} pontos", flush=True)


def run(mobile):
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width": 390 if mobile else 1440, "height": 844 if mobile else 900},
                                has_touch=mobile)
        page.add_init_script("""window.clips=[];window.played=[];
          const play=HTMLMediaElement.prototype.play;
          HTMLMediaElement.prototype.play=function(){
            const file=this.src.split('/').pop();clips.push(file);
            this.addEventListener('playing',()=>played.push(file),{once:true});
            return play.call(this);
          };""")
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(URL, wait_until="networkidle")
        page.locator("#play:enabled").wait_for()
        assert page.locator("#hearts").get_attribute("aria-label") == "1 vida"
        if mobile:
            page.locator("#play").tap()
            page.locator("#stage").tap()
            page.wait_for_function("clips.includes('phaseJump1.mp3')")
            page.wait_for_selector('#ticket-panel[data-phase="open"]')
            assert page.locator("#route-upper").inner_text() == "Estornar a cobrança"
            assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
            page.wait_for_function("played.includes('punch_u4LmMsr.mp3')")
            page.locator("#read-ticket").tap()
            position = page.evaluate("Runner.snapshot().scroll")
            page.wait_for_timeout(200)
            assert page.evaluate("Runner.snapshot().scroll") == position
            assert page.locator("#route-lower").is_visible()
            page.locator("#read-ticket").tap()
            page.wait_for_selector('#cabinet[data-mode="run"]')
            advance(page, 850)
            page.wait_for_function("played.includes('lasghter.mp3')")
            page.wait_for_selector('#cabinet[data-mode="lost"]')
            assert page.evaluate("clips").count(LAUGH) == 1
            assert page.locator("#hearts").get_attribute("aria-label") == "0 vidas"
            page.keyboard.press("r")
            state = page.evaluate("Runner.snapshot()")
            assert state["lives"] == 1 and state["grade"] == state["answered"] == state["students"] == 0
            print("Toque, martelo, risada, abdução e reinício OK", flush=True)
        else:
            page.locator("#expand").click()
            assert page.evaluate("!!document.fullscreenElement || !!document.querySelector('.expanded')")
            page.locator(".exit-screen").click()
            page.locator("#play").click()
            page.keyboard.press("Escape")
            pos = page.evaluate("Runner.snapshot().scroll")
            page.wait_for_timeout(150)
            assert page.evaluate("Runner.snapshot().scroll") == pos
            page.locator("#back").click()
            for target in (6, 7, 10):
                page.evaluate("clips.length=played.length=0")
                play_to_finish(page, target)
                if target == 6:
                    assert "1 chamado" in page.locator("#blurb").inner_text()
                page.locator("#back").click()
            page.locator("#sound").click()
            page.reload()
            assert page.locator("#best").inner_text() == "002500"
            assert page.locator("#sound").get_attribute("aria-pressed") == "false"
        assert not errors, errors
        browser.close()


if __name__ == "__main__":
    with ThreadPoolExecutor(max_workers=2) as pool:
        list(pool.map(run, [False, True]))
