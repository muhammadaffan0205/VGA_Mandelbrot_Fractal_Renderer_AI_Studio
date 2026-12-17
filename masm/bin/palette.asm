; ============================================================================
; palette.asm - VGA Mode 13h 256-Color Palette Mapper
; Target: 16-bit x86 MASM (.MODEL SMALL) / DOSBox
; ============================================================================

.MODEL SMALL                    ; 16-bit chhota memory model (ek code segment, ek data segment)

INCLUDE config.inc

PUBLIC GetColor                 ; Doosri files ke liye GetColor procedure visible banata hai

.CODE                           ; Code segment ki shuruat

; ----------------------------------------------------------------------------
; GetColor
; Purpose: Escape iteration count (0 .. MAX_ITER) ko VGA Mode 13h ke
;          256-color palette index mein tabdeel karta hai.
;          - Jo points set ke andar hain (iter == MAX_ITER) unhe 0 (black) deta hai.
;          - Jo points escape kar gaye unhe 32..55 ki 24 rangon wali band mein cycle karta hai.
; Input:   AL = raw iteration count (0 .. MAX_ITER)
; Output:  AL = VGA Mode 13h color index
; Preserves: BX, CX, DX
; ----------------------------------------------------------------------------
GetColor PROC                   ; GetColor procedure shuru
    CMP AL, MAX_ITER            ; Kya iteration count MAX_ITER ke barabar ya us se zyada hai?
    JAE gc_inside               ; Agar haan to point set ke andar hai -> black (0) par jao

    PUSH BX                     ; Caller ka BX register stack par mehfooz karta hai
    XOR AH, AH                  ; 8-bit DIV ke liye AL ko zero-extend karke AX banata hai
    MOV BL, PALETTE_SPAN        ; 24 rangon ki cycle ke liye divisor 24 BL mein rakhta hai
    DIV BL                      ; AX ko BL se taqseem karta hai; baqi (remainder) AH mein aata hai
    MOV AL, AH                  ; Baqi (0..23) ko AL mein laata hai
    ADD AL, PALETTE_OFFSET      ; Range 0..23 ko 32..55 tak shift karne ke liye 32 jamah karta hai
    POP BX                      ; Stack se BX wapas nikalta hai
    RET                         ; Caller ke paas wapas jata hai (rang AL mein)

gc_inside:                      ; Set ke andar wale pixels ka branch
    XOR AL, AL                  ; AL ko 0 karta hai (0 = black color index)
    RET                         ; Caller ke paas wapas jata hai (black AL mein)
GetColor ENDP                   ; GetColor procedure khatam

END                             ; File ka aakhir