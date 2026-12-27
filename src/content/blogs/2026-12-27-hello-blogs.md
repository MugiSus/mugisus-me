---
title: 個人サイトmugisus.meに個人ブログを作る
date: 2026-12-27
tags:
  - meta
  - frontend
---

## 御挨拶

始めました。静かに何でも書ける場所が欲しくなったのでついに私の個人サイトにblogsを作ってしまいました（Gemini Neonに作らせました）。

構成はいたってシンプルで、[mugisus.meリポジトリ](https://github.com/mugisus/mugisus-me) 中にmarkdownファイルを置いたらそれがなんやかんやパースされてビルドされるだけというものです。

普通ブログを作ろうというとき、記事の編集と保存には[CMS](https://developer.mozilla.org/ja/docs/Glossary/CMS)を使用します。今回も[ヘッドレスCMS](https://blog.microcms.io/what-is-headlesscms/)で管理することを考えたのですが（[脇田研究会Webサイト](https://wakita.sfc.keio.ac.jp/)では[Sanity](https://www.sanity.io/)を使用しています）、管理画面にわざわざログインしたり面倒なwebhookを設定したりしなきゃいけなさそうで（[脇田研究会Webサイト](https://wakita.sfc.keio.ac.jp/)では面倒なwebhookを設定しています）適当なディレクトリにmdファイルを置いてgit pushするだけのほうがいいな…と思ったのもありこっちにしました。

あとは大エーアイ時代というのもありプロジェクトの中にさえ置いておけば適当なコーディングエージェントが勝手に見てくれて書いてくれるんじゃないかなと思いました。実際便利だと思います。ホットリロードもできるし！

## 構成

| 項目       | 採用したもの                       |
| :--------- | :--------------------------------- |
| パース     | `markdown-it` + Vite プラグイン    |
| ハイライト | `@shikijs/markdown-it`             |
| スタイル   | カスタム `.prose` + Tailwind CSS 4 |

Anthony Fu（[X/antfu7](https://twitter.com/antfu)）さんの個人サイト（https://anthfu.me/）に完全に憧れてそれをフォローした技術選定です。

これ全部Gemini Neonに作らせたので多分いらない機能が大量に実装されていてこのあとそれを整理していく作業があります。嫌だな。今気づいたんですがthinking amountがMediumになってました。せめてHighにしておけば…

## 所信表明

頑張ります。どういう内容を書くかはまだ決めていませんが、自分の作品に関するメモや技術的なことを中心に書いていく予定です。今年中に[Fontsnap](https://fontsnap.mugisus.me/)の解説記事が書けたら◎。

勝手にキーワードっぽいのを見つけて[Cosense](https://scrapbox.io/)みたいにハイパーリンクを貼って関連記事を接続してくれる機能もつけたいです。というか今日橋本麦さんと話しててその話が即座にブログ（[garden.ooo](https://baku89.com/garden)）に記録されてたのが本当に素敵でその衝動で作っています。なので当面の目標は[garden.ooo](https://baku89.com/garden)です。

## おわりに

今VSCodeで記事を執筆してるんですがGitHub Copilotのサジェストがめちゃくちゃ性能低いし最悪なことしか言わない割に無理やり文章だけは接続させようとするせいで進行形でめちゃくちゃ書こうとした内容忘れて最悪です。でもCopilotが一番未来だった時代があったんだよな。Copilot、大エーアイ時代だよ。大エーアイ時代、Copilotだよ。

あとこの記事にたどり着くまでに少なくとも1回は帽子をかぶった女の子と出会ったと思いますが、頭を撫でてあげるといいことがあります。（たいしたことではない）
