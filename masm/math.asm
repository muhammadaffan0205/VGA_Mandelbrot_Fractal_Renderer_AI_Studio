; ============================================================================
; math.asm - Fixed-Point Complex Plane Mapping & Mandelbrot Engine
; Target: 16-bit x86 MASM (.MODEL SMALL) / DOSBox
; ============================================================================

.MODEL SMALL                    ; 16-bit chhota memory model (ek code segment, ek data segment)

INCLUDE config.inc

PUBLIC MapCoordinates           ; Doosri files ke liye MapCoordinates procedure visible banata hai
PUBLIC ComputeMandelbrot        ; Doosri files ke liye ComputeMandelbrot procedure visible banata hai

.DATA                           ; Data segment ki shuruat
    m_cr    DW 0                ; Complex number C ka real hissa (16-bit Q8.8)
    m_ci    DW 0                ; Complex number C ka imaginary hissa (16-bit Q8.8)
    m_zr    DW 0                ; Iteration number Z ka real hissa (16-bit Q8.8)
    m_zi    DW 0                ; Iteration number Z ka imaginary hissa (16-bit Q8.8)

.CODE                           ; Code segment ki shuruat
ASSUME DS:@DATA                 ; JWasm ko batata hai ke data labels DS segment se jure hain

; ----------------------------------------------------------------------------
; MapCoordinates
; Purpose: Screen pixel (X, Y) ko signed 16-bit Q8.8 fixed-point complex
;          plane coordinates (Cr, Ci) mein tabdeel karta hai.
; Input:   CX = X (0..319)
;          DX = Y (0..199)
; Output:  AX = Cr (Q8.8 signed)
;          BX = Ci (Q8.8 signed)
; Preserves: CX, DX, SI
; ----------------------------------------------------------------------------
MapCoordinates PROC             ; MapCoordinates procedure shuru
    PUSH CX                     ; Caller ka CX register stack par save karta hai
    PUSH DX                     ; Caller ka DX register stack par save karta hai
    PUSH SI                     ; Caller ka SI register stack par save karta hai

    MOV SI, DX                  ; Y coordinate ko SI mein mehfooz rakhta hai

    ; Cr = RE_MIN + (X * RE_SPAN) / SCREEN_WIDTH
    MOV AX, CX                  ; AX mein X pixel rakhta hai
    MOV BX, RE_SPAN             ; BX mein real axis span (768) rakhta hai
    IMUL BX                     ; DX:AX = X * 768 (32-bit signed zarb)
    MOV BX, SCREEN_WIDTH        ; BX mein screen width (320) rakhta hai
    IDIV BX                     ; AX = (X * 768) / 320 (signed taqseem)
    ADD AX, RE_MIN              ; AX mein RE_MIN (-512) jamah karke Cr banata hai
    MOV CX, AX                  ; Cr ko temporary tor par CX mein rakhta hai

    ; Ci = IM_MIN + (Y * IM_SPAN) / SCREEN_HEIGHT
    MOV AX, SI                  ; AX mein Y pixel rakhta hai
    MOV BX, IM_SPAN             ; BX mein imaginary axis span (614) rakhta hai
    IMUL BX                     ; DX:AX = Y * 614 (32-bit signed zarb)
    MOV BX, SCREEN_HEIGHT       ; BX mein screen height (200) rakhta hai
    IDIV BX                     ; AX = (Y * 614) / 200 (signed taqseem)
    ADD AX, IM_MIN              ; AX mein IM_MIN (-307) jamah karke Ci banata hai

    MOV BX, AX                  ; Output Ci ko BX mein rakhta hai
    MOV AX, CX                  ; Output Cr ko AX mein rakhta hai

    POP SI                      ; Stack se SI wapas nikalta hai
    POP DX                      ; Stack se DX wapas nikalta hai
    POP CX                      ; Stack se CX wapas nikalta hai
    RET                         ; Caller ke paas wapas jata hai
MapCoordinates ENDP             ; MapCoordinates procedure khatam

; ----------------------------------------------------------------------------
; ComputeMandelbrot
; Purpose: Z_0 = 0 + 0i se shuru kar ke Z_{n+1} = Z_n^2 + C ka loop chalata hai
;          jab tak |Z|^2 > 4.0 ya MAX_ITER poori na ho jaye.
; Input:   AX = Cr (Q8.8 signed)
;          BX = Ci (Q8.8 signed)
; Output:  AL = escape iteration count (0 .. MAX_ITER), AH = 0
; Preserves: CX, DX, SI, DI
; ----------------------------------------------------------------------------
ComputeMandelbrot PROC          ; ComputeMandelbrot procedure shuru
    PUSH CX                     ; Caller ka CX stack par save karta hai
    PUSH DX                     ; Caller ka DX stack par save karta hai
    PUSH SI                     ; Caller ka SI stack par save karta hai
    PUSH DI                     ; Caller ka DI stack par save karta hai

    MOV m_cr, AX                ; Input Cr ko m_cr variable mein save karta hai
    MOV m_ci, BX                ; Input Ci ko m_ci variable mein save karta hai
    MOV WORD PTR m_zr, 0        ; Shuruati Zr = 0 set karta hai
    MOV WORD PTR m_zi, 0        ; Shuruati Zi = 0 set karta hai
    XOR CX, CX                  ; Iteration counter CX ko 0 karta hai

mandel_loop:                    ; Mandelbrot iteration loop shuru
    MOV AX, m_zr                ; AX mein mojooda Zr lata hai
    FIX_MUL8 AX                 ; AX * AX ko Q8.8 mein zarb de kar result AX mein lata hai
    MOV SI, AX                  ; Zr^2 ko SI mein mehfooz karta hai

    MOV AX, m_zi                ; AX mein mojooda Zi lata hai
    FIX_MUL8 AX                 ; AX * AX ko Q8.8 mein zarb de kar result AX mein lata hai
    MOV DI, AX                  ; Zi^2 ko DI mein mehfooz karta hai

    MOV AX, SI                  ; AX = Zr^2
    ADD AX, DI                  ; AX = Zr^2 + Zi^2
    CMP AX, ESCAPE_LIMIT        ; Escape limit 1024 se muqabla karta hai
    JG mandel_done              ; Agar 1024 se barh jaye to loop se bahar niklo

    MOV AX, m_zr                ; AX = Zr
    IMUL m_zi                   ; DX:AX = Zr * Zi (32-bit Q16.16)
    SHL AX, 1                   ; AX ko 1 bit left shift karta hai
    RCL DX, 1                   ; DX ko carry ke saath 1 bit left shift kar ke 2*Zr*Zi banata hai
    FIX_SAR8                    ; 32-bit DX:AX se 8 bits shift kar ke Q8.8 result AX mein lata hai
    ADD AX, m_ci                ; Naye Zi ke liye m_ci jamah karta hai
    MOV BX, AX                  ; Naya Zi temporary tor par BX mein rakhta hai

    MOV AX, SI                  ; AX = Zr^2
    SUB AX, DI                  ; AX = Zr^2 - Zi^2
    ADD AX, m_cr                ; AX = (Zr^2 - Zi^2) + Cr
    MOV m_zr, AX                ; Naya Zr update karta hai
    MOV m_zi, BX                ; Naya Zi update karta hai

    INC CX                      ; Iteration count 1 barhata hai
    CMP CX, MAX_ITER            ; Kya MAX_ITER limit poori ho gayi?
    JL mandel_loop              ; Agar CX < MAX_ITER hai to loop jari rakho

mandel_done:                    ; Loop khatam hone ka label
    MOV AX, CX                  ; Final iteration count AL (AX) mein return karta hai

    POP DI                      ; Stack se DI wapas nikalta hai
    POP SI                      ; Stack se SI wapas nikalta hai
    POP DX                      ; Stack se DX wapas nikalta hai
    POP CX                      ; Stack se CX wapas nikalta hai
    RET                         ; Caller ke paas wapas jata hai
ComputeMandelbrot ENDP          ; ComputeMandelbrot procedure khatam

END                             ; File ka aakhir