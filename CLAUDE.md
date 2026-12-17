# maske

Kişisel veriyi dil modeline gitmeden önce yer tutucularla değiştiren, yanıt geldiğinde özgün haline geri çeviren açık kaynak TypeScript kütüphanesi. İlk dil paketi Türkçe ve Türkiye veri türleridir; çekirdek dilden bağımsızdır ve başka dil paketlerine açıktır. npm paket adı `maske`, MIT lisanslı.

Ayrıntılı kapsam ve kararlar: `docs/private/KVKK-Maskeleyici-Devir.md` (depoya girmez).

## Stack

TypeScript (`strict`), pnpm, tsdown ile ESM + CJS çıktısı, Vitest, Biome. Node 22 ve üstü. Tek paket, alt yollarla bölünmüş.

- `src/core`: dilden bağımsız çekirdek (maskeleme, geri çevirme, kasa); `maske` olarak dışa açılır
- `src/tr`: Türkiye veri türleri, doğrulayıcılar, Türkçe ek işleme; `maske/tr` olarak dışa açılır
- `src/adapters`: model istemcisi bağdaştırıcıları; SDK'lar isteğe bağlı eş bağımlılıktır
- `docs/public`: yayımlanan belgeler
- `docs/private`: depoya girmeyen çalışma belgeleri

## Komutlar

- `pnpm test`: Vitest testlerini koşar
- `pnpm check`: typecheck + lint + test; bir işi bitirmeden önce koşulur
- `pnpm build`: `dist/` altına ESM, CJS ve tip dosyalarını üretir

## Kurallar

1. Bir paket kurmadan veya bir kütüphanenin API'sini ilk kez kullanmadan önce güncel dokümanını context7 MCP üzerinden oku; kurulumu ve kullanımı dokümanın önerdiği biçimde yap, bellekten yazma.
2. Kod İngilizce yazılır: fonksiyon, sınıf, tip, değişken, dosya ve klasör adları, hata iletileri, kod yorumları ve commit iletileri. Adlandırma TypeScript geleneklerine uyar (`camelCase` fonksiyon ve değişken, `PascalCase` tip ve sınıf, `kebab-case` dosya). Türkçe yalnızca belgelerde ve test verisinde yer alır.
3. Çekirdek ve `tr` paketi dış bağımlılık almaz. Çekirdek, Node'a özgü API kullanmaz.
4. Dile özgü hiçbir kural çekirdeğe girmez; çekirdek dil paketlerini yalnızca arayüz üzerinden tanır.
5. Gerçek kişisel veri kullanılmaz. Testler uydurma veriyle yazılır: geçerli doğrulama haneli sahte kimlik numaraları, sahte IBAN'lar, uydurma isimler.
6. Bu depo herkese açıktır. Başka bir projeden kod, şema, prompt, yapılandırma, alan adı ya da veri kopyalanmaz; şirkete özgü adlar ve ayrıntılar burada geçmez.
7. Her yakalama iddiası ölçülür ve veri türü bazında raporlanır; yakalanamayanlar da belgelenir.
8. Varsayılanlar güvenli taraftadır: şüphe halinde maskele. Kasa kalıcı olarak saklanmaz.
9. Yer tutucu biçimi: köşeli parantez içinde büyük harfli, yalnızca İngiliz alfabesiyle yazılmış tür adı ve sıra numarası (ör. `[EMAIL_1]`). Ekler yer tutucunun dışında kalır.

## Roller ve modeller

İşin türü, onu kimin yapacağını belirler. Alt ajan tanımları `.claude/agents/` altındadır.

| İş | Kim | Model |
| --- | --- | --- |
| Mimari kararlar, planlama, proje üzerine konuşma, görev brifleri, fark incelemesi, PR'lar | Ana oturum | Fable 5.2 |
| Kaynak kod, test, migration ve araç yapılandırması değişiklikleri | `engineer` alt ajanı | Opus 5.5 |
| Doküman yazma ve düzenleme (README, rehber, ADR, plan, karar kaydı) | `doc-editor` alt ajanı | Sonnet 5.5 |
| Küçük, salt okunur işler: arama, listeleme, özetleme, basit denetim | `scout` alt ajanı | Haiku 5.5 |

- Ana oturum kod yazmaz; görevi brifiyle (amaç, dosyalar, kabul kriterleri, dal adı) `engineer`'a verir, dönen farkı okur ve doğrular, sonra push ve PR adımlarını yürütür.
- Alt ajanlar push etmez, PR açmaz ve merge yapmaz; brif açıkça istemedikçe commit dışında dışa dönük adım atmaz.
- Alt ajanın rutin sorularını ana oturum cevaplar; yalnızca geri alınamaz veya dışa dönük işlemler proje sahibine gider.

## Çalışma ilkeleri

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

### 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

### 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

### 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

### 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.
