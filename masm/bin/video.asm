; ============================================================================
; video.asm - VGA Mode 13h Graphics & Direct Video Memory Management
; Target: 16-bit x86 MASM (.MODEL SMALL) / DOSBox
; ============================================================================

.MODEL SMALL                    ; 16-bit chhota memory model (ek code segment, ek data segment)

INCLUDE config.inc

PUBLIC InitVGA                  ; Doosri files ke liye InitVGA procedure visible banata hai
PUBLIC DrawPixel                ; Doosri files ke liye DrawPixel procedure visible banata hai
PUBLIC RestoreTextMode          ; Doosri files ke liye RestoreTextMode procedure visible banata hai

.CODE                           ; Code segment ki shuruat

; ----------------------------------------------------------------------------
; InitVGA
; Purpose: Display adapter ko VGA Mode 13h (320x200, 256 colors) mein badalta hai
;          aur ES segment register ko video memory 0A000h par set karta hai.
; Input:   Koi nahi
; Output:  ES = 0A000h
; Clobbers: AX
; ----------------------------------------------------------------------------
InitVGA PROC                    ; InitVGA procedure shuru
    MOV AH, BIOS_SET_MODE       ; BIOS INT 10h ka sub-function 00h (video mode set) AH mein rakhta hai
    MOV AL, VGA_MODE_13H        ; Mode 13h (320x200x256) ka code AL mein rakhta hai
    INT 10h                     ; Video BIOS interrupt call kar ke Mode 13h on karta hai

    MOV AX, VGA_SEGMENT         ; Video RAM segment address 0A000h AX mein laata hai
    MOV ES, AX                  ; ES ko 0A000h set karta hai taake direct video memory likhi ja sake
    RET                         ; Caller ke paas wapas jata hai
InitVGA ENDP                    ; InitVGA procedure khatam

; ----------------------------------------------------------------------------
; DrawPixel
; Purpose: Ek 8-bit color index seedha VGA linear framebuffer ES:[DI] mein
;          likhta hai jahan DI = Y * 320 + X = (Y << 8) + (Y << 6) + X.
;          Slow BIOS INT 10h pixel calls se bachata hai.
; Input:   CX = X (0..319)
;          DX = Y (0..199)
;          AL = VGA color index (0..255)
;          ES = 0A000h
; Output:  Koi nahi (ES:[DI] mein byte likhta hai)
; Preserves: AX, BX, CX, DX, DI
; ----------------------------------------------------------------------------
DrawPixel PROC                  ; DrawPixel procedure shuru
    PUSH BX                     ; Caller ka BX register stack par mehfooz karta hai
    PUSH DI                     ; Caller ka DI register stack par mehfooz karta hai

    ; Y * 256 ko BX mein nikalta hai (Y < 200 ke liye DL mein Y aur BH mein shift)
    MOV BH, DL                  ; Y ko BH mein rakhta hai
    XOR BL, BL                  ; BL ko 0 karta hai -> BX = Y * 256

    ; Y * 64 = (Y * 256) >> 2 ko DI mein nikalta hai
    MOV DI, BX                  ; Y * 256 ko DI mein copy karta hai
    SHR DI, 1                   ; DI ko 1 bit right shift karta hai -> Y * 128
    SHR DI, 1                   ; DI ko dobara 1 bit right shift karta hai -> Y * 64

    ; DI = Y * 320 + X (kyunki 256 + 64 = 320)
    ADD DI, BX                  ; DI mein Y * 256 jamah karta hai -> DI = Y * 320
    ADD DI, CX                  ; DI mein X jamah karta hai -> DI = Y * 320 + X

    ; Seedha VGA video memory mein pixel ka rang likhta hai
    MOV ES:[DI], AL             ; ES:DI address par color index AL store karta hai

    POP DI                      ; Stack se DI wapas nikalta hai
    POP BX                      ; Stack se BX wapas nikalta hai
    RET                         ; Caller ke paas wapas jata hai
DrawPixel ENDP                  ; DrawPixel procedure khatam

; ----------------------------------------------------------------------------
; RestoreTextMode
; Purpose: DOS par wapas jane se pehle normal 80x25 16-color text mode (03h)
;          wapas set karta hai.
; Input:   Koi nahi
; Output:  Koi nahi
; Clobbers: AX
; ----------------------------------------------------------------------------
RestoreTextMode PROC            ; RestoreTextMode procedure shuru
    MOV AH, BIOS_SET_MODE       ; BIOS INT 10h sub-function 00h AH mein rakhta hai
    MOV AL, TEXT_MODE_03H       ; Normal text mode 03h ka code AL mein rakhta hai
    INT 10h                     ; Video BIOS interrupt call kar ke text mode wapas lata hai
    RET                         ; Caller ke paas wapas jata hai
RestoreTextMode ENDP            ; RestoreTextMode procedure khatam

END                             ; File ka aakhir