<template>
  <main>
    <div class="my-w mx-auto content">
      <Header />
      <div>
        <RouterView />
      </div>
    </div>
  </main>
  <Footer />
</template>

<style scoped>
main {
  min-height: 100%;
  overflow: hidden;
  background-color: var(--bg-color);
}
.content {
  padding-bottom: 278px;
}
</style>
