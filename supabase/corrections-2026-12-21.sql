-- Corrections of the texts stored in Supabase (typos, bottle size, address,
-- English text of Blanc de Gamay). Same corrections as in src/content.
-- Safe to run twice. Run it once the site version that goes with it is live.
begin;

update public.wines set
  conditionnement = replace(conditionnement, '0.75 cL', '75 cl'),
  description = replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(description::text, 'bien mûrs accompagné d''une',
      'bien mûrs accompagnée d''une'), 'boisée dûe à',
      'boisée due à'), 'An complex',
      'A complex'), 'de ce millésimé',
      'de ce millésime'), 'tiandes',
      'viandes'), 'Soupes et potages',
      'soupes et potages'), 'soups and soups',
      'soups'), 'contre étiquette ont été pensées',
      'contre-étiquette ont été pensés'), 'Autant d''atout invitant',
      'Autant d''atouts invitant'), 'particularites',
      'particularities'), 'avec ces notes fruitées',
      'avec ses notes fruitées'), 'The candy is surprising',
      'The candy-like finish is surprising'), 'dark sauce , grilled',
      'dark sauce, grilled'), 'grilled red meats and roasted',
      'grilled and roasted red meats')::jsonb,
  pairing = replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(pairing::text, 'bien mûrs accompagné d''une',
      'bien mûrs accompagnée d''une'), 'boisée dûe à',
      'boisée due à'), 'An complex',
      'A complex'), 'de ce millésimé',
      'de ce millésime'), 'tiandes',
      'viandes'), 'Soupes et potages',
      'soupes et potages'), 'soups and soups',
      'soups'), 'contre étiquette ont été pensées',
      'contre-étiquette ont été pensés'), 'Autant d''atout invitant',
      'Autant d''atouts invitant'), 'particularites',
      'particularities'), 'avec ces notes fruitées',
      'avec ses notes fruitées'), 'The candy is surprising',
      'The candy-like finish is surprising'), 'dark sauce , grilled',
      'dark sauce, grilled'), 'grilled red meats and roasted',
      'grilled and roasted red meats')::jsonb;

update public.wines set
  garde = case when garde = 'À préciser' then '' else garde end,
  description = jsonb_set(description, '{en}', to_jsonb('This Blanc de Gamay is made by pressing Gamay grapes directly, as for a white wine. A year in oak barrels gives it complexity and structure. A rare treat to enjoy with grilled or roasted white and red meats.'::text)),
  pairing = jsonb_set(pairing, '{en}', to_jsonb('Aperitif, pasta and rice, grilled and roasted white meats, meats in brown sauce, meats in light sauce, grilled and roasted red meats'::text))
where bottle = 'BlancDeGamay'
  and pairing->>'en' = 'Pairings to complete in the admin';

update public.site_content set
  content_value = replace(replace(replace(replace(replace(replace(replace(replace(replace(content_value::text, 'commme',
      'comme'), 'Mariannick et Guillaume qui représente ainsi la 3eme génération de viticulteur.',
      'Mariannick et Guillaume, qui représentent ainsi la 3e génération de viticulteurs.'), '7 Hectares',
      '7 hectares'), 'dans les respect du terroir alliée',
      'dans le respect du terroir, alliée'), 'techniques de productions',
      'techniques de production'), 'and grew business',
      'and grew the business'), 'Godefoyr',
      'Godefroy'), 'Envoyez nous',
      'Envoyez-nous'), 'Votre message.',
      'Votre message')::jsonb;

commit;
