import type { ComponentType } from 'react';
import { DartsBoardEmbed } from './embeds/DartsBoardEmbed';
import { FieldNotesEmbed } from './embeds/FieldNotesEmbed';
import { LinkLibraryEmbed } from './embeds/LinkLibraryEmbed';
import { PhotoGalleryEmbed } from './embeds/PhotoGalleryEmbed';
import { PianoChordsEmbed } from './embeds/PianoChordsEmbed';
import { RubikAlgorithmsEmbed } from './embeds/RubikAlgorithmsEmbed';
import { TwitterFeedEmbed } from './embeds/TwitterFeedEmbed';
import { TypingStatsEmbed } from './embeds/TypingStatsEmbed';
import type { HobbyEmbedProps } from './embeds/types';

type EmbedDefinition = {
  title: string;
  description: string;
  interactive: boolean;
  Component: ComponentType<HobbyEmbedProps>;
};

const embedRegistry: Record<string, EmbedDefinition> = {
  'photo-gallery': {
    title: 'Photo lab',
    description: 'Images and references.',
    interactive: true,
    Component: PhotoGalleryEmbed
  },
  'twitter-feed': {
    title: 'Social feed',
    description: 'Public posts and profile links.',
    interactive: false,
    Component: TwitterFeedEmbed
  },
  'rubik-algorithms': {
    title: 'Algorithms',
    description: 'Move notation with practice context.',
    interactive: true,
    Component: RubikAlgorithmsEmbed
  },
  'typing-stats': {
    title: 'Typing profiles',
    description: 'Typing profiles and practice links.',
    interactive: false,
    Component: TypingStatsEmbed
  },
  'darts-board': {
    title: 'Darts board',
    description: 'Board, gear, and practice notes.',
    interactive: false,
    Component: DartsBoardEmbed
  },
  'link-library': {
    title: 'Link library',
    description: 'External references.',
    interactive: false,
    Component: LinkLibraryEmbed
  },
  'piano-chords': {
    title: 'Chord player',
    description: 'Chord, voicing, and audio pages.',
    interactive: true,
    Component: PianoChordsEmbed
  },
  'field-notes': {
    title: 'Links and pages',
    description: 'Links and related pages.',
    interactive: false,
    Component: FieldNotesEmbed
  }
};

export const HobbyInteractiveEmbed = ({ type, ...props }: HobbyEmbedProps & { type: string }) => {
  const name = embedRegistry[type] ? type : 'field-notes';
  const { title, description, interactive, Component } = embedRegistry[name];

  return (
    <section
      className="module"
      data-embed={name}
      data-interactive={interactive}
      data-status={props.status ?? 'active'}
    >
      <h2>{props.moduleTitle ?? title}</h2>
      <p className="module-summary">
        {props.moduleDescription || props.description || description}
      </p>
      <Component {...props} />
    </section>
  );
};
