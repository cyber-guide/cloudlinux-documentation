<template>
  <div class="theme-container">
    <HeaderLayout :isMobileWidth="isMobileWidth"/>
    <DocsCardsWrapper/>
    <Footer/>
  </div>
</template>

<script setup>
import DocsCardsWrapper from "../cards/DocsCardsWrapper.vue";
import Footer from "../footer/Footer.vue";
import HeaderLayout from '../header/HeaderLayout.vue'
import {useMobileBreakpoint} from "../../composables/useMobileBreakpoint";

const { isMobileWidth } = useMobileBreakpoint()
</script>
