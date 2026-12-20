# Keep styling in CSS modules and tokens

The notebook look already lives in custom CSS. Tailwind CSS v4 could mirror the same tokens as utilities, which would stop new sections from inventing spacing, but it would also become a second styling language beside the KERES stage, the seven-segment display, and the 404 inspector. Tokens stay in `tokens.css`. Component CSS moves into CSS Modules as each component is touched. Global CSS remains the tokens, the reset, and the focus ring. Tailwind stays out unless a new page starts inventing spacing by hand.

Behavior that is easy to get wrong can still come from an unstyled library later. A visual component kit stays out, because its defaults would replace the notebook look.
